import os
from django.conf import settings
from django.core.files.storage import default_storage
from django.http import HttpRequest, HttpResponse, JsonResponse
from django.shortcuts import render, get_object_or_404
from django.db.models import QuerySet 
from .models import Task
from django.template.loader import render_to_string

from app_api_todo.ai_utils import whisper_model, get_smart_gemini_response, text_to_speach_elevenlabs, text_to_speech_backup

def task_list(request: HttpRequest) -> HttpResponse:
    tasks: QuerySet = Task.objects.all()  # ORM : Object relation mapper
    return render(request, "main/add_task.html", {"tasks": tasks})

def get_ai_description(request):
    if request.method == "POST":
        user_input = ""

        # Check if it's a voice request (File)
        if request.FILES.get('audio_blob'):
            audio_file = request.FILES['audio_blob']
            temp_name = default_storage.save('temp_voice.wav', audio_file)
            full_path = os.path.join(settings.MEDIA_ROOT, temp_name)

            # Action: Whisper turns sound into text
            result = whisper_model.transcribe(full_path)
            user_input = result['text']
            os.remove(full_path)  # Cleanup

        # Or if it's a Typed request (Text)
        else:
            user_input = request.POST.get("task_name")

        if not user_input:
            return JsonResponse({"error": "No input received"}, status=400)

        # Action: Gemini processes the text with full conversational depth
        ai_text = get_smart_gemini_response(user_input)

        # Action: ElevenLabs generates the human voice
        audio_url = text_to_speach_elevenlabs(ai_text)
        if not audio_url:
            audio_url = text_to_speech_backup(ai_text)

        return JsonResponse({
            "user_text": user_input,
            "description": ai_text,
            "audio_url": audio_url
        }, status=201)


# def get_ai_description(request: HttpRequest) -> HttpResponse:
#     if request.method == "POST": 
#         task_name = request.POST.get("task_name")
#         # Gemini identifies the language and provides steps
#         ai_description = get_gemini_suggestions(task_name)

#         return JsonResponse({"description": ai_description}, status=201)

#     return JsonResponse({"error": "Invalid request"}, status=400)

def add_task(request: HttpRequest) -> HttpResponse:
    if request.method == "POST":
        task_name: str = request.POST.get("task_name")
        task_description: str = request.POST.get("task_description")

        if task_name:
            #  Uniqueness check
            if not Task.objects.filter(name=task_name).exists():
                Task.objects.create(name=task_name, description=task_description)
                # Update list after saving new task
                tasks: QuerySet = Task.objects.all()
                # print(tasks)

                # TypeError: Object of type QuerySet is not JSON serializable
                html_string: str = render_to_string("main/task_rows.html", {"tasks": tasks})
                return JsonResponse({
                    "tasks": html_string,
                    "message": "Task added successfully"}, status=201) 

            else:
                return JsonResponse({
                    "message": "Task already exists!"}, status=400)

        else:
            return JsonResponse({
                "success": True,
                "message": "Task name should be provided"}, status=400)

    return render(request, "main/add_task.html")               # HttpResponse

def edit_task(request: HttpRequest, id: int) -> HttpResponse:
    if request.method == "POST":
        task_name = request.POST.get("task_name")
        task_description = request.POST.get("task_description")

        if not Task.objects.filter(name=task_name).exclude(id=id).exists():
            task = Task.objects.get(id=id)
            task.name = task_name
            task.description = task_description
            task.save()
            tasks: QuerySet = Task.objects.all()
            html_string = render_to_string("main/task_rows.html", {"tasks": tasks})
            return JsonResponse({
                "tasks": html_string,
                "message": "Task updated successfully!"}, status=201)

def delete_task(request: HttpRequest, task_id=None) -> HttpResponse:
    if request.method == "POST":
        task = get_object_or_404(Task, pk=task_id)
        task.delete()

        tasks: QuerySet = Task.objects.all()
        html_string = render_to_string("main/task_rows.html", {"tasks": tasks})
        return JsonResponse({
            "tasks": html_string,
            "message": "Task deleted successfully!"}, status=201)

def toggle_complete(request: HttpRequest, task_id=None) -> HttpResponse:        # "toggle" refers to a function or control that switches between two possible states or option, such as "on" and "off" or "visible" or "hidden".
    if request.method == "POST":
        task = get_object_or_404(Task, pk=task_id)
        task.completed = True
        task.save()

        # Updating the taskList
        tasks: QuerySet = Task.objects.all()
        html_string = render_to_string("main/task_rows.html", {"tasks": tasks})
        return JsonResponse({
            "tasks": html_string,
            "message": "Your task has marked as completed!"
        })

    


    
    
            

            
                
                

