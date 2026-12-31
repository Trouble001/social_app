from django.urls import path

from .views import AdminOverviewView, AdminUserDetailView, AdminUserListView

urlpatterns = [
    path("overview/", AdminOverviewView.as_view(), name="admin-overview"),
    path("users/", AdminUserListView.as_view(), name="admin-users-list"),
    path("users/<uuid:user_id>/", AdminUserDetailView.as_view(), name="admin-users-detail"),
]