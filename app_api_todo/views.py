# # Speech Recognition
# import speech_recognition as sr 
# from django.http import JsonResponse

# Google Gemini
from .ai_utils import get_smart_gemini_response

from django.shortcuts import render
from rest_framework.request import Request 
from rest_framework.response import Response 
from todoapp.models import Task 
from rest_framework.decorators import api_view 
from rest_framework import status 
from .serializers import TaskSerializer

from .serializers import TaskSerializer 
from django.db.models.query import QuerySet 

# Create your views here.
@api_view(['POST'])
def add_task_with_ai(request: Request) -> Response:
    task_name = request.data.get("name")
    if not task_name:
        return Response({"error": "Name is required"}, status=400)
    
    # Call our fixed AI function
    description_from_ai = get_gemini_suggestions(task_name)

    # Save to db.sqlite3 via serializer
    data = {
        "name": task_name,
        "description": description_from_ai,
        "completed": False
    }

    serializer = TaskSerializer(data=data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)
    
    return Response(serializer.errors, status=400)

@api_view(['POST'])
def add_task(request: Request) ->Response:
    serializer = TaskSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()  # completed will be false bydefault
        return Response(
            {
                "message": "Task created!",
                "Task": serializer.data
            }
        )

    return Response(serializer.errors, status=400)

@api_view(['GET'])
def display_tasks(request: Request) ->Response:
    tasks = Task.objects.all()
    serializer = TaskSerializer(tasks, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def display_by_id(request: Request, id: int) ->Response:
    try:
        task = Task.objects.get(id=id)
        serializer = TaskSerializer(task)
        return Response(serializer.data)

    except Task.DoesNotExist:
        return Response(
            {"error": "Task not found"}, status=404
        )

@api_view(['PUT'])
def update_put_api(request: Request) ->Response:

    id = request.data.get("id")
    if not id:
        return Response({"error": "ID not provided"}, status=400)
    try:
        task = Task.objects.get(id=id)
        serializer = TaskSerializer(task, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "Task Updated",
                    "Task": serializer.data
                }
            )

        return Response(serializer.errors, status=400)

    except Task.DoesNotExist:
        return Response(
            {"error": "Task not found"}, status=404
        )

@api_view(['DELETE'])
def delete_api(request: Request, id: int) ->Response:
    try:
        task = Task.objects.get(id=id)
        task.delete()
        return Response(
            {"message": "Task deleted successfully!"}, status=status.HTTP_204_NO_CONTENT
        )
    except Task.DoesNotExist:
        return Response(
            {"error": "Task not found"}, status=404
        ) 

@api_view(['PATCH'])
def mark_task_completed(request: Request, id: int) ->Response:
    try:
        task = Task.objects.get(id=id)
    except Task.DoesNotExist:
        return Response(
            {"error": "Task not found"}, status=404
        )

    task.completed = True 
    task.save()

    serializer = TaskSerializer(task)
    return Response(
        {
            "message": "Task marked as completed",
            "Task": serializer.data
        }
    )