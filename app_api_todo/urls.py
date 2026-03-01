from django.urls import path 
from . import views

urlpatterns = [
    path("add/", views.add_task),
    path("add-ai/", views.add_task_with_ai),  # New AI Endpoint
    path("display/", views.display_tasks),
    path("display_by_id/<int:id>/", views.display_by_id),
    path("update_put_api/", views.update_put_api),
    path("delete_api/<int:id>/", views.delete_api),
    path("update_patch_api/<int:id>/", views.mark_task_completed),
]
