from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.views import APIView

from apps.accounts.models import AccountAuditLog, User
from apps.core.responses import success_response
from .permissions import IsAdminStaff
from .selectors import get_admin_overview_stats, list_admin_users
from .serializers import AdminUserSerializer, AdminUserUpdateSerializer
from .services import delete_user_by_admin, update_user_by_admin


class AdminPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


class AdminOverviewView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        stats = get_admin_overview_stats()
        return success_response(data=stats, message="Admin overview fetched.")


class AdminUserListView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        include_deleted = request.query_params.get("include_deleted", "").lower() == "true"
        qs = list_admin_users(
            search=request.query_params.get("search", ""),
            is_active=request.query_params.get("is_active"),
            is_staff=request.query_params.get("is_staff"),
            include_deleted=include_deleted,
        )
        paginator = AdminPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = AdminUserSerializer(page, many=True, context={"request": request})

        return success_response(
            data={
                "results": serializer.data,
                "count": paginator.page.paginator.count,
                "next": paginator.get_next_link(),
                "previous": paginator.get_previous_link(),
                "page": paginator.page.number,
                "total_pages": paginator.page.paginator.num_pages,
            },
            message="Users fetched.",
        )


class AdminUserDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request, user_id):
        user = get_object_or_404(User.objects.select_related("profile"), pk=user_id)
        data = AdminUserSerializer(user, context={"request": request}).data
        return success_response(data=data, message="User fetched.")

    def patch(self, request, user_id):
        target_user = get_object_or_404(User.objects.select_related("profile"), pk=user_id)
        serializer = AdminUserUpdateSerializer(
            data=request.data,
            partial=True,
            context={"target_user": target_user},
        )
        serializer.is_valid(raise_exception=True)

        updated_user = update_user_by_admin(
            actor=request.user,
            target_user=target_user,
            validated_data=serializer.validated_data,
        )
        data = AdminUserSerializer(updated_user, context={"request": request}).data
        return success_response(data=data, message="User updated.")

    def delete(self, request, user_id):
        target_user = get_object_or_404(User, pk=user_id)
        reason = request.query_params.get("reason") or (
            request.data.get("reason", "") if isinstance(request.data, dict) else ""
        )
        delete_user_by_admin(actor=request.user, target_user=target_user, reason=reason)
        return success_response(
            data=None,
            message="User anonymized and deleted.",
            status_code=status.HTTP_200_OK,
        )


class AdminAuditLogListView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = AccountAuditLog.objects.select_related("actor_user").order_by("-created_at")

        action = request.query_params.get("action")
        if action:
            qs = qs.filter(action=action)

        target_user_id = request.query_params.get("target_user_id")
        if target_user_id:
            qs = qs.filter(target_user_id=target_user_id)

        paginator = AdminPagination()
        page = paginator.paginate_queryset(qs, request)
        items = [
            {
                "id": str(log.id),
                "target_user_id": str(log.target_user_id),
                "target_username_snapshot": log.target_username_snapshot,
                "actor_type": log.actor_type,
                "actor_username": log.actor_user.username if log.actor_user else None,
                "action": log.action,
                "reason": log.reason,
                "metadata": log.metadata,
                "created_at": log.created_at.isoformat(),
            }
            for log in page
        ]

        return success_response(
            data={
                "results": items,
                "count": paginator.page.paginator.count,
                "next": paginator.get_next_link(),
                "previous": paginator.get_previous_link(),
                "page": paginator.page.number,
                "total_pages": paginator.page.paginator.num_pages,
            },
            message="Audit logs fetched.",
        )