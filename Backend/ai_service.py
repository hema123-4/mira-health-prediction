import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

MODELS_TO_TRY = [
    "models/gemini-2.0-flash-lite",
    "models/gemini-2.0-flash",
    "models/gemini-2.5-flash",
    "models/gemini-flash-latest",
]

def get_health_prediction(full_name: str, glucose: float,
                          haemoglobin: float, cholesterol: float) -> str:
    prompt = f"""
    You are a medical AI assistant. Analyze the following blood test results 
    for patient {full_name} and provide a brief health risk assessment.

    Blood Test Results:
    - Glucose      : {glucose} mg/dL
    - Haemoglobin  : {haemoglobin} g/dL
    - Cholesterol  : {cholesterol} mg/dL

    Normal Reference Ranges:
    - Glucose      : 70–100 mg/dL (fasting)
    - Haemoglobin  : 12–17 g/dL
    - Cholesterol  : below 200 mg/dL

    Instructions:
    - Compare each value against the normal range
    - Identify any abnormal values
    - Give a short health risk prediction (2-3 sentences max)
    - End with one simple recommendation
    - Do NOT use bullet points, keep it as plain paragraph text

    Response must be under 80 words.
    """

    for model_name in MODELS_TO_TRY:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt
            )
            return response.text.strip()
        except Exception as e:
            error_msg = str(e)
            if "404" in error_msg or "NOT_FOUND" in error_msg:
                continue
            elif "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
                continue
            else:
                return f"Prediction unavailable: {error_msg}"

    return "Prediction unavailable: No working model found. Please check your API key."