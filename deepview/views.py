from django.shortcuts import render
from django.http import JsonResponse, HttpResponseBadRequest
import json


def index(request):
    """Render the visual model builder UI."""
    return render(request, 'deepview/index.html')


def generate_code(request):
    """API endpoint: accept JSON model spec and return Keras/TensorFlow python code.

    Expected JSON shape:
    {
      "input_dim": 10,
      "hidden_layers": [32, 64],
      "activation": "relu",
      "output_dim": 1,
      "output_activation": "sigmoid"
    }
    """
    if request.method != 'POST':
        return HttpResponseBadRequest('POST required')

    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except Exception:
        return HttpResponseBadRequest('Invalid JSON')

    # Validate / sanitize
    try:
        input_dim = int(payload.get('input_dim', 1))
        hidden_layers = payload.get('hidden_layers', []) or []
        hidden_layers = [int(max(0, int(x))) for x in hidden_layers]
        output_dim = int(payload.get('output_dim', 1))
        activation = str(payload.get('activation', 'relu'))
        output_activation = str(payload.get('output_activation', 'sigmoid'))
    except Exception:
        return HttpResponseBadRequest('Bad values in payload')

    # Build code string (Keras Sequential)
    lines = [
        'from tensorflow import keras',
        'from tensorflow.keras import layers',
        '',
        'def build_model():',
        f'    model = keras.Sequential()'
    ]

    lines.append(f'    model.add(layers.Input(shape=({input_dim},)))')
    for units in hidden_layers:
        lines.append(f'    model.add(layers.Dense({units}, activation="{activation}"))')

    lines.append(f'    model.add(layers.Dense({output_dim}, activation="{output_activation}"))')
    lines.append('    return model')

    code = '\n'.join(lines)
    return JsonResponse({'code': code})
