from rest_framework import serializers
from todoapp.models import Task 

# Serializer converts complex python Model instance/object into python native form so that it can be presented via API.
class TaskSerializer(serializers.ModelSerializer):
    created_at = serializers.DateTimeField(
        format="%d %B %Y",
        read_only=True
    )

    class Meta:
        model = Task
        fields = ("id", "name", "description", "completed", "created_at")