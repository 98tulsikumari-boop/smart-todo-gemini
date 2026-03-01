import os 
import whisper 
import requests 

from google import genai
from google.genai import errors
from django.conf import settings
from gtts import gTTS
# ------------------------------------------------------
# def get_gemini_suggestions(task_name):
#     try:
#         client = genai.Client(api_key=settings.GEMINI_API_KEY)
        
#         # This prompt forces Gemini to detect any of the 22 Indian languages
#         prompt = (
#             f"User Task: '{task_name}'. "
#             "Identify the language used. Provide 3 short sub-steps to complete this task. "
#             "STRICT RULE: You MUST reply ONLY in the same language the user used. "
#             "If they used Hindi, reply in Hindi. If Tamil, reply in Tamil. "
#             "If they used Hinglish (Hindi words in English script), reply in Hinglish."
#         )
        
#         response = client.models.generate_content(
#             model="gemini-3-flash-preview", 
#             contents=prompt
#         )
#         return response.text
#     except Exception as e:
#         return f"Error: {str(e)}"
# -------------------------------------------------------

# Load Whisper model globally once to save memory/time 
whisper_model = whisper.load_model("base")

def get_smart_gemini_response(user_input):
    """Unlocks full conversational depth."""
    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)

        # Prompting Gemini to be a full conversational assistant
        prompt = (
            f"Context: The user is interacting with a smart voice-enabled To-Do assistant."
            f"User Input: '{user_input}'. "
            "Goal: Act as a helpful, professional, and detailed human-like assistant."
            "Do not limit yourself to 3 steps. Provide a complete, thoughtful, and detailed response. "
            "Language: Respond strictly in the same language the user used (Hindi, tamil, English, Hinglish, etc.)."
        )

        response = client.models.generate_content(
            model="gemini-3-flash-preview",
            contents=prompt
        )
        return response.text 
    except errors.ServerError as e:
        if "503" in str(e): 
            return "The Ai is a bit busy right now due to high demand. Pleasewait a moment and try again!"
        return f"AI Error: {str(e)}"


def text_to_speach_elevenlabs(text):
    """Converts text to human-quality audio."""
    api_key = os.getenv("ELEVENLABS_API_KEY")
    # 'Aria' voice ID - high quality & multilingual 
    voice_id = "9BWtsMIN2Sbc0u8s"
    url = f"https://api.elevenlabs.io/v1/text-to-speach/{voice_id}"

    headers = {"xi-api-key": api_key, "Content-Type": "application/json"}
    data = {
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}
    }

    try: 
        res = requests.post(url, json=data, timeout=10)
        if res.status_code == 200:
            print("Success: Using ElevenLabs Voice") 
            file_path = os.path.join(settings.MEDIA_ROOT, 'ai_response.mp3')
            with open(file_path, 'wb') as f:
                f.write(res.content)
            return f"{settings.MEDIA_URL}ai_response.mp3"
    except Exception:
        return None # Triggers backup if ElevenLabs fails
    return None

def text_to_speech_backup(text):
    """Free unlimited backup using gTTS."""
    print("WARNING: ElevenLabs failed. Using gTTS Backup instead.")
    try:
        tts = gTTS(text=text, lang='en') # Supports Hindi/English accents
        file_path = os.path.join(settings.MEDIA_ROOT, 'ai_response.mp3')
        tts.save(file_path)
        return f"{settings.MEDIA_URL}ai_response.mp3"
    except:
        return None

    # res = requests.post(url, json=data)
    # if res.status_code == 200:
    #     file_path = os.path.join(settings.MEDIA_ROOT, 'ai_response.mp3')
    #     with open(file_path, 'wb') as f:
    #         f.write(res.content)
    #     return f"{settings.MEDIA_URL}ai_response.mp3"
    # return None