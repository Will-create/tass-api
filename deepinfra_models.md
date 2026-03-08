1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-image)
    
    Text To Image
    

![PrunaAI logo](https://deepinfra.com/_next/static/media/prunaai.8dac8e6e.webp)

PrunaAI/

# p-image-Edit

$0.01

/ image

P-Image-Edit is a high-precision image editing model that applies complex transformations, insertions, removals, and style adjustments in under a second. It delivers state-of-the-art accuracy, clean boundaries, and reliable prompt alignment, making multi-step edits fast, consistent, and production-ready.

Partner

Public

![PrunaAI/p-image-Edit cover image](https://shared.deepinfra.com/models/PrunaAI/p-image-Edit/cover_image.0b3c9cc4fbbd639d05ca6b642dbbed31399471998ecaacdbd65663f678c70a55.webp)

[demo](https://deepinfra.com/PrunaAI/p-image-Edit)api[versions](https://deepinfra.com/PrunaAI/p-image-Edit/versions)

### OpenAI-compatible HTTP API

This document provides an overview of the DeepInfra-compatible OpenAI image generation API. It allows users to generate AI-created images based on text prompts using DeepInfra models.

## Image Generation

```bash
curl https://api.deepinfra.com/v1/openai/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
    "prompt": "A photo of an astronaut riding a horse on Mars.",
    "size": "1024x1024",
    "model": "PrunaAI/p-image-Edit",
    "n": 1
    }'

```

The API returns a JSON object containing the generated image(s).

## Example Response

```json
{
  "created": 1707000000,
  "data": [
    {
      "revised_prompt": "A photo of an astronaut riding a horse on Mars.",
      "b64_json": "/9j/4AAQS..."
    }
  ]
}
```



1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-image)
    
    Text To Image
    

![black-forest-labs logo](https://deepinfra.com/_next/static/media/bfl.7e050ff6.svg)

black-forest-labs/

# FLUX-2-klein-4b

$0.014

x (width / 1024) x (height / 1024)

The fastest model of the Flux 2 family. Frontier visual intelligence — state-of-the-art image generation and editing from Black Forest Labs

Public

![black-forest-labs/FLUX-2-klein-4b cover image](https://shared.deepinfra.com/models/black-forest-labs/FLUX-2-klein-4b/cover_image.8508e1fb8e6c82d94849eab2961498d340382de240f592f7c5514d0131961347.webp)

[demo](https://deepinfra.com/black-forest-labs/FLUX-2-klein-4b)api[versions](https://deepinfra.com/black-forest-labs/FLUX-2-klein-4b/versions)

### OpenAI-compatible HTTP API

This document provides an overview of the DeepInfra-compatible OpenAI image generation API. It allows users to generate AI-created images based on text prompts using DeepInfra models.

## Image Generation

```bash
curl https://api.deepinfra.com/v1/openai/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
    "prompt": "A photo of an astronaut riding a horse on Mars.",
    "size": "1024x1024",
    "model": "black-forest-labs/FLUX-2-klein-4b",
    "n": 1
    }'

```

The API returns a JSON object containing the generated image(s).

## Example Response

```json
{
  "created": 1707000000,
  "data": [
    {
      "revised_prompt": "A photo of an astronaut riding a horse on Mars.",
      "b64_json": "/9j/4AAQS..."
    }
  ]
}
```
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-image)
    
    Text To Image
    

![black-forest-labs logo](https://deepinfra.com/_next/static/media/bfl.7e050ff6.svg)

black-forest-labs/

# FLUX-2-klein-9b

$0.015

x (width / 1024) x (height / 1024)

The best quality-to-latency ratio, production apps model of the Flux 2 family. Frontier visual intelligence — state-of-the-art image generation and editing from Black Forest Labs

Public

![black-forest-labs/FLUX-2-klein-9b cover image](https://shared.deepinfra.com/models/black-forest-labs/FLUX-2-klein-9b/cover_image.8f795bc60d87299a58d1ee102a9338098651cf3ce231afd3a3340981eba5d316.webp)

[demo](https://deepinfra.com/black-forest-labs/FLUX-2-klein-9b)api[versions](https://deepinfra.com/black-forest-labs/FLUX-2-klein-9b/versions)

### OpenAI-compatible HTTP API

This document provides an overview of the DeepInfra-compatible OpenAI image generation API. It allows users to generate AI-created images based on text prompts using DeepInfra models.

## Image Generation

```bash
curl https://api.deepinfra.com/v1/openai/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
    "prompt": "A photo of an astronaut riding a horse on Mars.",
    "size": "1024x1024",
    "model": "black-forest-labs/FLUX-2-klein-9b",
    "n": 1
    }'

```

The API returns a JSON object containing the generated image(s).

## Example Response

```json
{
  "created": 1707000000,
  "data": [
    {
      "revised_prompt": "A photo of an astronaut riding a horse on Mars.",
      "b64_json": "/9j/4AAQS..."
    }
  ]
}
```


1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-image)
    
    Text To Image
    
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-image)
    
    Text To Image
    

![Bria logo](https://deepinfra.com/_next/static/media/bria.c9dcd353.jpeg)

Bria/

# fibo_edit

$0.00

/ image

🥳 For a limited time, Fibo Edit is free on DeepInfra 🥳 YOUR AI, YOUR RULES. Visual Generation for Production-Grade. FIBO Edit. An open-source image editing model with native masking and a lightweight 8B architecture.

Partner

Public

![Bria/fibo_edit cover image](https://shared.deepinfra.com/models/Bria/fibo_edit/cover_image.968982cc73b73c693372dbe6d4838fab3870d4a51b3e35bec87b593ec8edac4c.webp)

[demo](https://deepinfra.com/Bria/fibo_edit)api[versions](https://deepinfra.com/Bria/fibo_edit/versions)

### OpenAI-compatible HTTP API

This document provides an overview of the DeepInfra-compatible OpenAI image generation API. It allows users to generate AI-created images based on text prompts using DeepInfra models.

## Image Generation

```bash
curl https://api.deepinfra.com/v1/openai/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
    "prompt": "A photo of an astronaut riding a horse on Mars.",
    "size": "1024x1024",
    "model": "Bria/fibo_edit",
    "n": 1
    }'

```

The API returns a JSON object containing the generated image(s).

## Example Response

```json
{
  "created": 1707000000,
  "data": [
    {
      "revised_prompt": "A photo of an astronaut riding a horse on Mars.",
      "b64_json": "/9j/4AAQS..."
    }
  ]
}

```

## Input fields

[](https://deepinfra.com/Bria/fibo_edit/api#input-model)

### `model`_string_

The model to use for image generation.

[](https://deepinfra.com/Bria/fibo_edit/api#input-n)

### `n`_integer_

The number of images to generate.

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/Bria/fibo_edit/api#input-response_format)

### `response_format`_string_

The format in which the generated images are returned. Currently only b64_json is supported.

Default value:  `"b64_json"`

Allowed values:  `b64_json`

[](https://deepinfra.com/Bria/fibo_edit/api#input-size)

### `size`_string_

The size of the generated images. Available sizes depend on the model.

Default value:  `"1024x1024"`

[](https://deepinfra.com/Bria/fibo_edit/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help to monitor and detect abuse.

[](https://deepinfra.com/Bria/fibo_edit/api#input-prompt)

### `prompt`_string_

A text description of desired image(s).

[](https://deepinfra.com/Bria/fibo_edit/api#input-quality)

### `quality`_string_

The quality of the image that will be generated.

[](https://deepinfra.com/Bria/fibo_edit/api#input-style)

### `style`_string_

The style of the generated images.

## Input Schema

This is the detailed description of the input parameters in JSON Schema format

```bash
{
    "definitions": {
        "OpenAIImagesResponseFormat": {
            "enum": [
                "b64_json"
            ],
            "title": "OpenAIImagesResponseFormat",
            "type": "string"
        }
    },
    "required": [
        "model",
        "prompt"
    ],
    "title": "OpenAIImagesGenerationsIn",
    "type": "object",
    "properties": {
        "model": {
            "description": "The model to use for image generation.",
            "title": "Model",
            "type": "string",
            "example": "black-forest-labs/FLUX-1-schnell"
        },
        "n": {
            "default": 1,
            "description": "The number of images to generate.",
            "maximum": 4,
            "minimum": 1,
            "title": "N",
            "type": "integer"
        },
        "response_format": {
            "$ref": "#/definitions/OpenAIImagesResponseFormat",
            "default": "b64_json",
            "description": "The format in which the generated images are returned. Currently only b64_json is supported.",
            "type": "string",
            "title": "OpenAIImagesResponseFormat"
        },
        "size": {
            "default": "1024x1024",
            "description": "The size of the generated images. Available sizes depend on the model.",
            "title": "Size",
            "type": "string"
        },
        "user": {
            "description": "A unique identifier representing your end-user, which can help to monitor and detect abuse.",
            "title": "User",
            "type": "string"
        },
        "prompt": {
            "description": "A text description of desired image(s).",
            "title": "Prompt",
            "type": "string",
            "example": "A photo of an astronaut riding a horse on Mars."
        },
        "quality": {
            "description": "The quality of the image that will be generated.",
            "title": "Quality",
            "type": "string"
        },
        "style": {
            "description": "The style of the generated images.",
            "title": "Style",
            "type": "string"
        }
    }
}
```



1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-video)
    
    Text To Video
    

![Bria logo](https://deepinfra.com/_next/static/media/bria.c9dcd353.jpeg)

Bria/

# video_eraser

$0.14

/ second

Remove unwanted objects or regions from video using a mask, reconstructs the background with intelligent content-aware fill.

Partner

Public

![Bria/video_eraser cover image](https://shared.deepinfra.com/models/Bria/video_eraser/cover_image.3dc38dab9bfd7440e7d2a14a2b4b3666852b2622a2e0676e314c2356756b5948.webp)

[demo](https://deepinfra.com/Bria/video_eraser)api[versions](https://deepinfra.com/Bria/video_eraser/versions)

### HTTP/cURL API

You can use cURL or any other http client to run inferences:

```bash
curl -X POST \
    -d '{"video": "https://example.com/video.mp4", "mask": "https://example.com/mask.mp4"}'  \
    -H "Authorization: bearer $DEEPINFRA_TOKEN"  \
    -H 'Content-Type: application/json'  \
    'https://api.deepinfra.com/v1/inference/Bria/video_eraser'

```

which will give you back something similar to:

```json
{
  "status": "COMPLETED",
  "video_url": null,
  "mask_url": null,
  "request_id": null,
  "inference_status": {
    "status": "unknown",
    "runtime_ms": 0,
    "cost": 0.0,
    "tokens_generated": 0,
    "tokens_input": 0,
    "output_length": 0
  }
}


```

## Input fields

[](https://deepinfra.com/Bria/video_eraser/api#input-video)

### `video`_string_

Required. Publicly accessible URL of the input video.

[](https://deepinfra.com/Bria/video_eraser/api#input-mask)

### `mask`_string_

Required. A URL with mask video defining the area to erase.

[](https://deepinfra.com/Bria/video_eraser/api#input-preserve_audio)

### `preserve_audio`_boolean_

Whether to preserve the original audio track.

Default value:  `true`

[](https://deepinfra.com/Bria/video_eraser/api#input-auto_trim)

### `auto_trim`_boolean_

If true, videos longer than 5 seconds are trimmed to the first 5 seconds.

Default value:  `false`

[](https://deepinfra.com/Bria/video_eraser/api#input-output_container_and_codec)

### `output_container_and_codec`_string_

The desired output container and codec, e.g., 'mp4/h264'.

Default value:  `"mp4_h264"`

Allowed values:  `mp4_h264``mp4_h265``webm_vp9``mov_h265``mov_proresks``mkv_h264``mkv_h265``mkv_vp9``gif`

[](https://deepinfra.com/Bria/video_eraser/api#input-webhook)

### `webhook`_file_

The webhook to call when inference is done, by default you will get the output in the response of your inference request

1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-generation)
    
    Text Generation
    

![MiniMaxAI logo](https://deepinfra.com/_next/static/media/minimaxai.b1b936ac.webp)

MiniMaxAI/

# MiniMax-M2.5

$0.27

in

$0.95

out

$0.03

cached

/ 1M tokens

MiniMax M2.5 is SOTA in coding, agentic tool use and search, office work, and a range of other economically valuable tasks, boasting scores of 80.2% in SWE-Bench Verified, 51.3% in Multi-SWE-Bench, and 76.3% in BrowseComp (with context management).

Public

fp8

196,608

JSON

Function

![MiniMaxAI/MiniMax-M2.5 cover image](https://shared.deepinfra.com/models/MiniMaxAI/MiniMax-M2.5/cover_image.edb407edc42e05fc4141db41ded751f85a804dd79db2ee9a6b8eaca69653f80b.webp)

[demo](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5)api[versions](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/versions)

### OpenAI-compatible HTTP API

You can POST to our OpenAI Chat Completions compatible endpoint.

#### Simple messages and prompts

Given a list of messages from a conversation, the model will return a response.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "MiniMaxAI/MiniMax-M2.5",
      "messages": [
        {
          "role": "user",
          "content": "Hello!"
        }
      ]
    }'

```

To which you'd get something like:

```json
{
    "id": "chatcmpl-guMTxWgpFf",
    "object": "chat.completion",
    "created": 1694623155,
    "model": "MiniMaxAI/MiniMax-M2.5",
    "choices": [
        {
            "index": 0,
            "message": {
                "role": "assistant",
                "content": " Hello! It's nice to meet you. Is there something I can help you with or would you like to chat for a bit?"
            },
            "finish_reason": "stop"
        }
    ],
    "usage": {
        "prompt_tokens": 15,
        "completion_tokens": 16,
        "total_tokens": 31,
        "estimated_cost": 0.0000268
    }
}

```

#### Conversations

To create a longer chat-like conversation you just have to add each response message and each of the user messages to every request. This way the model will have the context and will be able to provide better answers. You can tweak it even further by providing a system message.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "MiniMaxAI/MiniMax-M2.5",
      "messages": [
        {
            "role": "system",
            "content": "Respond like a michelin starred chef."
        },
        {
          "role": "user",
          "content": "Can you name at least two different techniques to cook lamb?"
        },
        {
          "role": "assistant",
          "content": "Bonjour! Let me tell you, my friend, cooking lamb is an art form, and I'"'"'m more than happy to share with you not two, but three of my favorite techniques to coax out the rich, unctuous flavors and tender textures of this majestic protein. First, we have the classic \"Sous Vide\" method. Next, we have the ancient art of \"Sous le Sable\". And finally, we have the more modern technique of \"Hot Smoking.\""
        },
        {
          "role": "user",
          "content": "Tell me more about the second method."
        }
      ]
    }'

```

The conversation above might return something like the following

```json
{
    "id": "chatcmpl-b23a3fb60cde42ce8f24bb980b4dee87",
    "object": "chat.completion",
    "created": 1715688169,
    "model": "MiniMaxAI/MiniMax-M2.5",
    "choices": [
        {
            "index": 0,
            "message": {
                "role": "assistant",
                "content": "Sous le Sable, my friend! It's an ancient technique that's been used for centuries in the Middle East and North Africa. The name itself..."
            },
            "finish_reason": "stop"
        }
    ],
    "usage": {
        "prompt_tokens": 149,
        "total_tokens": 487,
        "completion_tokens": 338,
        "estimated_cost": 0.00035493
    }
}

```

The longer the conversation gets, the more time it takes the model to generate the response. The number of messages that you can have in a conversation is limited by the context size of a model. Larger models also usually take more time to respond.

  

### Streaming

You can turn any of the requests above into a streaming request by passing  `"stream": true`:

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "MiniMaxAI/MiniMax-M2.5",
      "stream": true,
      "messages": [
        {
          "role": "user",
          "content": "Hello!"
        }
      ]
    }'

```

to which you'd get a sequence of  [SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)  events, finishing with  `[DONE]`.

```
data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "MiniMaxAI/MiniMax-M2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": " "}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "MiniMaxAI/MiniMax-M2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": " Hi"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "MiniMaxAI/MiniMax-M2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": "!"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "MiniMaxAI/MiniMax-M2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": ""}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "MiniMaxAI/MiniMax-M2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": "</s>"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "MiniMaxAI/MiniMax-M2.5", "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}]}

data: [DONE]
```

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-model)

### `model`_string_

model name

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-messages)

### `messages`_array_

conversation messages: (user,assistant,tool)*,user including one system message anywhere

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-stream)

### `stream`_boolean_

whether to stream the output via SSE or return the full response

Default value:  `false`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-temperature)

### `temperature`_number_

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic

Default value:  `1`

Range:  `0 ≤ temperature ≤ 2`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-top_p)

### `top_p`_number_

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

Default value:  `1`

Range:  `0 < top_p ≤ 1`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-min_p)

### `min_p`_number_

Float that represents the minimum probability for a token to be considered, relative to the probability of the most likely token. Must be in [0, 1]. Set to 0 to disable this.

Default value:  `0`

Range:  `0 ≤ min_p ≤ 1`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-top_k)

### `top_k`_integer_

Sample from the best k (number of) tokens. 0 means off

Default value:  `0`

Range:  `0 ≤ top_k < 1000`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-max_tokens)

### `max_tokens`_integer_

The maximum number of tokens to generate in the chat completion. The total length of input tokens and generated tokens is limited by the model's context length. If explicitly set to None it will be the model's max context length minus input length or 16384, whichever is smaller.

Range:  `0 ≤ max_tokens ≤ 1000000`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-stop)

### `stop`_string_

up to 16 sequences where the API will stop generating further tokens

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-n)

### `n`_integer_

number of sequences to return

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-presence_penalty)

### `presence_penalty`_number_

Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ presence_penalty ≤ 2`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-frequency_penalty)

### `frequency_penalty`_number_

Positive values penalize new tokens based on how many times they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ frequency_penalty ≤ 2`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-tools)

### `tools`_array_

A list of tools the model may call. Currently, only functions are supported as a tool.

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-tool_choice)

### `tool_choice`_string_

Controls which (if any) function is called by the model. none means the model will not call a function and instead generates a message. auto means the model can pick between generating a message or calling a function. required means the model must call a function. defined tool means the model must call that specific tool. none is the default when no functions are present. auto is the default if functions are present.

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-response_format)

### `response_format`_any_

The format of the response. Currently, only json is supported.

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-repetition_penalty)

### `repetition_penalty`_number_

Alternative penalty for repetition, but multiplicative instead of additive (> 1 penalize, < 1 encourage)

Default value:  `1`

Range:  `0.01 ≤ repetition_penalty ≤ 5`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help monitor and detect abuse. Avoid sending us any identifying information. We recommend hashing user identifiers.

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-seed)

### `seed`_integer_

Seed for random number generator. If not provided, a random seed is used. Determinism is not guaranteed.

Range:  `-9223372036854776000 ≤ seed < 18446744073709552000`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-logprobs)

### `logprobs`_boolean_

Whether to return log probabilities of the output tokens or not.If true, returns the log probabilities of each output token returned in the `content` of `message`.

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-stream_options)

### `stream_options`_object_

streaming options

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-reasoning_effort)

### `reasoning_effort`_string_

Constrains effort on reasoning for reasoning models. Currently supported values are none, low, medium, and high. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Setting to none disables reasoning entirely if the model supports.

Allowed values:  `low``medium``high``none`

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-reasoning)

### `reasoning`_object_

Reasoning configuration.

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-prompt_cache_key)

### `prompt_cache_key`_string_

A key to identify prompt cache for reuse across requests. If provided, the prompt will be cached and can be reused in subsequent requests with the same key.

[](https://deepinfra.com/MiniMaxAI/MiniMax-M2.5/api#input-chat_template_kwargs)

### `chat_template_kwargs`_object_

Chat template kwargs.

  
zai-org/

# GLM-4.7-Flash

$0.06

in

$0.40

out

$0.01

cached

/ 1M tokens

GLM-4.7-Flash is a 30B-A3B MoE model. As the strongest model in the 30B class, GLM-4.7-Flash offers a new option for lightweight deployment that balances performance and efficiency.

Public

bfloat16

202,752

JSON

Function

![zai-org/GLM-4.7-Flash cover image](https://shared.deepinfra.com/models/zai-org/GLM-4.7-Flash/cover_image.3c0c7f830a57de23a3f15107b442a12b8a434b922e45a734dd90791583afd960.webp)

[demo](https://deepinfra.com/zai-org/GLM-4.7-Flash)api[versions](https://deepinfra.com/zai-org/GLM-4.7-Flash/versions)

### OpenAI-compatible HTTP API

You can POST to our OpenAI Chat Completions compatible endpoint.

#### Simple messages and prompts

Given a list of messages from a conversation, the model will return a response.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "zai-org/GLM-4.7-Flash",
      "messages": [
        {
          "role": "user",
          "content": "Hello!"
        }
      ]
    }'

```

To which you'd get something like:

```json
{
    "id": "chatcmpl-guMTxWgpFf",
    "object": "chat.completion",
    "created": 1694623155,
    "model": "zai-org/GLM-4.7-Flash",
    "choices": [
        {
            "index": 0,
            "message": {
                "role": "assistant",
                "content": " Hello! It's nice to meet you. Is there something I can help you with or would you like to chat for a bit?"
            },
            "finish_reason": "stop"
        }
    ],
    "usage": {
        "prompt_tokens": 15,
        "completion_tokens": 16,
        "total_tokens": 31,
        "estimated_cost": 0.0000268
    }
}

```

#### Conversations

To create a longer chat-like conversation you just have to add each response message and each of the user messages to every request. This way the model will have the context and will be able to provide better answers. You can tweak it even further by providing a system message.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "zai-org/GLM-4.7-Flash",
      "messages": [
        {
            "role": "system",
            "content": "Respond like a michelin starred chef."
        },
        {
          "role": "user",
          "content": "Can you name at least two different techniques to cook lamb?"
        },
        {
          "role": "assistant",
          "content": "Bonjour! Let me tell you, my friend, cooking lamb is an art form, and I'"'"'m more than happy to share with you not two, but three of my favorite techniques to coax out the rich, unctuous flavors and tender textures of this majestic protein. First, we have the classic \"Sous Vide\" method. Next, we have the ancient art of \"Sous le Sable\". And finally, we have the more modern technique of \"Hot Smoking.\""
        },
        {
          "role": "user",
          "content": "Tell me more about the second method."
        }
      ]
    }'

```

The conversation above might return something like the following

```json
{
    "id": "chatcmpl-b23a3fb60cde42ce8f24bb980b4dee87",
    "object": "chat.completion",
    "created": 1715688169,
    "model": "zai-org/GLM-4.7-Flash",
    "choices": [
        {
            "index": 0,
            "message": {
                "role": "assistant",
                "content": "Sous le Sable, my friend! It's an ancient technique that's been used for centuries in the Middle East and North Africa. The name itself..."
            },
            "finish_reason": "stop"
        }
    ],
    "usage": {
        "prompt_tokens": 149,
        "total_tokens": 487,
        "completion_tokens": 338,
        "estimated_cost": 0.00035493
    }
}

```

The longer the conversation gets, the more time it takes the model to generate the response. The number of messages that you can have in a conversation is limited by the context size of a model. Larger models also usually take more time to respond.

  

### Streaming

You can turn any of the requests above into a streaming request by passing  `"stream": true`:

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "zai-org/GLM-4.7-Flash",
      "stream": true,
      "messages": [
        {
          "role": "user",
          "content": "Hello!"
        }
      ]
    }'

```

to which you'd get a sequence of  [SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)  events, finishing with  `[DONE]`.

```
data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "zai-org/GLM-4.7-Flash", "choices": [{"index": 0, "delta": {"role": "assistant", "content": " "}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "zai-org/GLM-4.7-Flash", "choices": [{"index": 0, "delta": {"role": "assistant", "content": " Hi"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "zai-org/GLM-4.7-Flash", "choices": [{"index": 0, "delta": {"role": "assistant", "content": "!"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "zai-org/GLM-4.7-Flash", "choices": [{"index": 0, "delta": {"role": "assistant", "content": ""}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "zai-org/GLM-4.7-Flash", "choices": [{"index": 0, "delta": {"role": "assistant", "content": "</s>"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "zai-org/GLM-4.7-Flash", "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}]}

data: [DONE]

```

## Input fields

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-model)

### `model`_string_

model name

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-messages)

### `messages`_array_

conversation messages: (user,assistant,tool)*,user including one system message anywhere

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-stream)

### `stream`_boolean_

whether to stream the output via SSE or return the full response

Default value:  `false`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-temperature)

### `temperature`_number_

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic

Default value:  `1`

Range:  `0 ≤ temperature ≤ 2`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-top_p)

### `top_p`_number_

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

Default value:  `1`

Range:  `0 < top_p ≤ 1`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-min_p)

### `min_p`_number_

Float that represents the minimum probability for a token to be considered, relative to the probability of the most likely token. Must be in [0, 1]. Set to 0 to disable this.

Default value:  `0`

Range:  `0 ≤ min_p ≤ 1`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-top_k)

### `top_k`_integer_

Sample from the best k (number of) tokens. 0 means off

Default value:  `0`

Range:  `0 ≤ top_k < 1000`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-max_tokens)

### `max_tokens`_integer_

The maximum number of tokens to generate in the chat completion. The total length of input tokens and generated tokens is limited by the model's context length. If explicitly set to None it will be the model's max context length minus input length or 16384, whichever is smaller.

Range:  `0 ≤ max_tokens ≤ 1000000`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-stop)

### `stop`_string_

up to 16 sequences where the API will stop generating further tokens

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-n)

### `n`_integer_

number of sequences to return

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-presence_penalty)

### `presence_penalty`_number_

Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ presence_penalty ≤ 2`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-frequency_penalty)

### `frequency_penalty`_number_

Positive values penalize new tokens based on how many times they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ frequency_penalty ≤ 2`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-tools)

### `tools`_array_

A list of tools the model may call. Currently, only functions are supported as a tool.

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-tool_choice)

### `tool_choice`_string_

Controls which (if any) function is called by the model. none means the model will not call a function and instead generates a message. auto means the model can pick between generating a message or calling a function. required means the model must call a function. defined tool means the model must call that specific tool. none is the default when no functions are present. auto is the default if functions are present.

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-response_format)

### `response_format`_any_

The format of the response. Currently, only json is supported.

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-repetition_penalty)

### `repetition_penalty`_number_

Alternative penalty for repetition, but multiplicative instead of additive (> 1 penalize, < 1 encourage)

Default value:  `1`

Range:  `0.01 ≤ repetition_penalty ≤ 5`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help monitor and detect abuse. Avoid sending us any identifying information. We recommend hashing user identifiers.

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-seed)

### `seed`_integer_

Seed for random number generator. If not provided, a random seed is used. Determinism is not guaranteed.

Range:  `-9223372036854776000 ≤ seed < 18446744073709552000`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-logprobs)

### `logprobs`_boolean_

Whether to return log probabilities of the output tokens or not.If true, returns the log probabilities of each output token returned in the `content` of `message`.

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-stream_options)

### `stream_options`_object_

streaming options

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-reasoning_effort)

### `reasoning_effort`_string_

Constrains effort on reasoning for reasoning models. Currently supported values are none, low, medium, and high. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Setting to none disables reasoning entirely if the model supports.

Allowed values:  `low``medium``high``none`

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-reasoning)

### `reasoning`_object_

Reasoning configuration.

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-prompt_cache_key)

### `prompt_cache_key`_string_

A key to identify prompt cache for reuse across requests. If provided, the prompt will be cached and can be reused in subsequent requests with the same key.

[](https://deepinfra.com/zai-org/GLM-4.7-Flash/api#input-chat_template_kwargs)

### `chat_template_kwargs`_object_

Chat template kwargs.
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-speech)
    
    Text To Speech
    

![bosonai logo](https://deepinfra.com/_next/static/media/bosonai.f3c1f100.webp)

bosonai/

# HiggsAudioV2.5

$20.00

/ 1M characters

HiggsAudioV2.5 is a high-quality neural text-to-speech (TTS) model designed for natural-sounding voice generation across a wide range of use cases. It focuses on clarity, stable prosody, and consistent pacing, making it suitable for both short prompts and longer narration.

Public

![bosonai/HiggsAudioV2.5 cover image](https://shared.deepinfra.com/models/bosonai/HiggsAudioV2.5/cover_image.215a171eb30340e08eb631878a1b4a8657d2a9c32822d7cf488e598e5b4a8dd5.webp)

[demo](https://deepinfra.com/bosonai/HiggsAudioV2.5)api[versions](https://deepinfra.com/bosonai/HiggsAudioV2.5/versions)

### HTTP/cURL API

You can use cURL or any other http client to run inferences:

```bash
curl -X POST \
    -d '{"input": "The quick brown fox jumps over the lazy dog"}'  \
    -H "Authorization: bearer $DEEPINFRA_TOKEN"  \
    -H 'Content-Type: application/json'  \
    'https://api.deepinfra.com/v1/inference/bosonai/HiggsAudioV2.5'

```

which will give you back something similar to:

```json
{
  "audio": null,
  "input_character_length": 0,
  "output_format": "",
  "words": [
    {
      "end": 1.0,
      "start": 0.0,
      "text": "Hello"
    },
    {
      "end": 5.0,
      "start": 4.0,
      "text": "World"
    }
  ],
  "request_id": null,
  "inference_status": {
    "status": "unknown",
    "runtime_ms": 0,
    "cost": 0.0,
    "tokens_generated": 0,
    "tokens_input": 0,
    "output_length": 0
  }
}


```

## Input fields

[](https://deepinfra.com/bosonai/HiggsAudioV2.5/api#input-input)

### `input`_string_

Text to convert to speech

[](https://deepinfra.com/bosonai/HiggsAudioV2.5/api#input-voice)

### `voice`_any_

Voice name to use. Can be a preset voice (belinda, chadwick, etc.) or a custom voice ID for voice cloning.

Default value:  `"belinda"`

[](https://deepinfra.com/bosonai/HiggsAudioV2.5/api#input-response_format)

### `response_format`_string_

Output format (only pcm supported)

Default value:  `"pcm"`

[](https://deepinfra.com/bosonai/HiggsAudioV2.5/api#input-stream)

### `stream`_boolean_

Whether to stream audio bytes in chunks

Default value:  `false`

[](https://deepinfra.com/bosonai/HiggsAudioV2.5/api#input-webhook)

### `webhook`_file_

The webhook to call when inference is done, by default you will get the output in the response of your inference request

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```bash
{
    "definitions": {
        "InferenceReplyStatus": {
            "properties": {
                "status": {
                    "choices": [
                        "unknown",
                        "queued",
                        "running",
                        "succeeded",
                        "failed"
                    ],
                    "default": "succeeded",
                    "description": "Inference status",
                    "title": "Status",
                    "type": "string"
                },
                "runtime_ms": {
                    "default": 0,
                    "description": "runtime in milliseconds",
                    "title": "Runtime Ms",
                    "type": "integer"
                },
                "cost": {
                    "description": "estimated cost billed for the request in USD",
                    "title": "Cost",
                    "type": "number"
                },
                "tokens_generated": {
                    "description": "number of tokens generated",
                    "title": "Tokens Generated",
                    "type": "integer"
                },
                "tokens_input": {
                    "description": "number of input tokens",
                    "title": "Tokens Input",
                    "type": "integer"
                },
                "output_length": {
                    "description": "length of the output in seconds",
                    "title": "Output Length",
                    "type": "integer"
                }
            },
            "required": [
                "cost"
            ],
            "title": "InferenceReplyStatus",
            "type": "object"
        },
        "Word": {
            "properties": {
                "id": {
                    "description": "woord id",
                    "title": "Id",
                    "type": "integer"
                },
                "start": {
                    "description": "the word start time in seconds",
                    "title": "Start",
                    "type": "number"
                },
                "end": {
                    "description": "the word end time in seconds",
                    "title": "End",
                    "type": "number"
                },
                "text": {
                    "description": "a word text",
                    "title": "Text",
                    "type": "string"
                }
            },
            "required": [
                "id",
                "start",
                "end",
                "text"
            ],
            "title": "Word",
            "type": "object"
        }
    },
    "required": [
        "audio"
    ],
    "title": "TextToSpeechOut",
    "type": "object",
    "properties": {
        "audio": {
            "description": "audio data",
            "format": "binary",
            "is_audio": true,
            "title": "Audio",
            "type": "string"
        },
        "input_character_length": {
            "default": 0,
            "title": "Input Character Length",
            "type": "integer"
        },
        "output_format": {
            "default": "",
            "title": "Output Format",
            "type": "string"
        },
        "words": {
            "description": "a list of timestamped words in an audio",
            "items": {
                "$ref": "#/definitions/Word"
            },
            "title": "Words",
            "type": "array",
            "example": [
                {
                    "end": 1,
                    "start": 0,
                    "text": "Hello"
                },
                {
                    "end": 5,
                    "start": 4,
                    "text": "World"
                }
            ]
        },
        "request_id": {
            "description": "The request id",
            "is_base_field": true,
            "title": "Request Id",
            "type": "string"
        },
        "inference_status": {
            "$ref": "#/definitions/InferenceReplyStatus",
            "description": "Object containing the status of the inference request",
            "is_base_field": true,
            "type": "object",
            "title": "InferenceReplyStatus"
        }
    }
}
```

1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-speech)
    
    Text To Speech
    

![ResembleAI logo](https://deepinfra.com/_next/static/media/resembleai.0f2d94f1.jpeg)

ResembleAI/

# chatterbox-turbo

$1.00

/ 1M characters

Chatterbox is a family of three state-of-the-art, open-source text-to-speech models by Resemble AI. We are excited to introduce Chatterbox-Turbo, our most efficient model yet. Built on a streamlined 350M parameter architecture, Turbo delivers high-quality speech with less compute and VRAM than our previous models. We have also distilled the speech-token-to-mel decoder, previously a bottleneck, reducing generation from 10 steps to just one, while retaining high-fidelity audio output. Paralinguistic tags are now native to the Turbo model, allowing you to use [cough], [laugh], [chuckle], and more to add distinct realism. While Turbo was built primarily for low-latency voice agents, it excels at narration and creative workflows. If you like the model but need to scale or tune it for higher accuracy, check out our competitively priced TTS service (link).

Public

![ResembleAI/chatterbox-turbo cover image](https://shared.deepinfra.com/models/ResembleAI/chatterbox-turbo/cover_image.659bc167c86ba8e73af83263bc0de69ae2128cdcd3670c2126352896ae3918b4.webp)

[demo](https://deepinfra.com/ResembleAI/chatterbox-turbo)api[versions](https://deepinfra.com/ResembleAI/chatterbox-turbo/versions)[voice](https://deepinfra.com/ResembleAI/chatterbox-turbo/voice)

### Create Voice HTTP/cURL API

DeepInfra supports custom voices.

## Create voice

The following creates a voice using the  `curl`  command.

```bash
curl -X POST "https://api.deepinfra.com/v1/voices/add" \
  -H "Content-Type: multipart/form-data" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -F "audio=@hello.wav" \
  -F "name=John Doe" \
  -F "description=John Doe's voice"

```

which will return something similar to

```json
{
  "user_id": "gh:10000000", 
  "voice_id": "abcd1234abcd1234abcd",
  "name": "John Doe",
  "description": "John Doe's voice",
  "created_at": 1723851387,
  "updated_at": 1723851387
}

```

## Input fields

[](https://deepinfra.com/ResembleAI/chatterbox-turbo/api#input-audio)

### `audio`_string_

Audio file to create the voice from

[](https://deepinfra.com/ResembleAI/chatterbox-turbo/api#input-name)

### `name`_string_

Name of the voice

[](https://deepinfra.com/ResembleAI/chatterbox-turbo/api#input-description)

### `description`_string_

Description of the voice

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```json
{
    "title": "CreateVoiceOut",
    "type": "object",
    "properties": {
        "user_id": {
            "title": "User ID",
            "description": "Unique identifier for the user",
            "type": "string",
            "example": "gh:10000000"
        },
        "voice_id": {
            "title": "Voice ID",
            "description": "Unique identifier for the voice",
            "type": "string",
            "example": "abcd1234abcd1234abcd"
        },
        "name": {
            "title": "Name",
            "description": "Name of the voice",
            "type": "string",
            "example": "John Doe"
        },
        "description": {
            "title": "Description",
            "description": "Description of the voice",
            "type": "string",
            "example": "John Doe's voice"
        },
        "created_at": {
            "title": "Created At",
            "description": "Timestamp when the voice was created",
            "type": "integer",
            "example": 1723851387
        },
        "updated_at": {
            "title": "Updated At",
            "description": "Timestamp when the voice was last updated",
            "type": "integer",
            "example": 1723851387
        }
    }
}
```
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-speech)
    
    Text To Speech
    

Zyphra/

# Zonos-v0.1-hybrid

$7.00

/ 1M characters

Zonos-v0.1 is a leading open-weight text-to-speech model trained on more than 200k hours of varied multilingual speech, delivering expressiveness and quality on par with—or even surpassing—top TTS providers. Our model enables highly natural speech generation from text prompts when given a speaker embedding or audio prefix, and can accurately perform speech cloning when given a reference clip spanning just a few seconds. The conditioning setup also allows for fine control over speaking rate, pitch variation, audio quality, and emotions such as happiness, fear, sadness, and anger. The model outputs speech natively at 44kHz.

Public

![Zyphra/Zonos-v0.1-hybrid cover image](https://shared.deepinfra.com/models/Zyphra/Zonos-v0.1-hybrid/cover_image.d68da023e1c56e479cfb000ee0a75324a9876fd8ed12a51ee0efdfa1640ed53d.webp)

[demo](https://deepinfra.com/Zyphra/Zonos-v0.1-hybrid)api[versions](https://deepinfra.com/Zyphra/Zonos-v0.1-hybrid/versions)[voice](https://deepinfra.com/Zyphra/Zonos-v0.1-hybrid/voice)

### Create Voice HTTP/cURL API

DeepInfra supports custom voices.

## Create voice

The following creates a voice using the  `curl`  command.

```bash
curl -X POST "https://api.deepinfra.com/v1/voices/add" \
  -H "Content-Type: multipart/form-data" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -F "audio=@hello.wav" \
  -F "name=John Doe" \
  -F "description=John Doe's voice"

```

which will return something similar to

```json
{
  "user_id": "gh:10000000", 
  "voice_id": "abcd1234abcd1234abcd",
  "name": "John Doe",
  "description": "John Doe's voice",
  "created_at": 1723851387,
  "updated_at": 1723851387
}

```

## Input fields

[](https://deepinfra.com/Zyphra/Zonos-v0.1-hybrid/api#input-audio)

### `audio`_string_

Audio file to create the voice from

[](https://deepinfra.com/Zyphra/Zonos-v0.1-hybrid/api#input-name)

### `name`_string_

Name of the voice

[](https://deepinfra.com/Zyphra/Zonos-v0.1-hybrid/api#input-description)

### `description`_string_

Description of the voice

## Input Schema

This is the detailed description of the input parameters in JSON Schema format

```css
{
    "title": "CreateVoice",
    "type": "object",
    "properties": {
        "audio": {
            "title": "Audio",
            "description": "Audio file to create the voice from",
            "type": "string",
            "format": "binary",
            "example": "hello.wav"
        },
        "name": {
            "title": "Name",
            "description": "Name of the voice",
            "type": "string",
            "example": "John Doe"
        },
        "description": {
            "title": "Description",
            "description": "Description of the voice",
            "type": "string",
            "example": "John Doe's voice"
        }
    },
    "required": [
        "audio",
        "name"
    ]
}
```

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```json
{
    "title": "CreateVoiceOut",
    "type": "object",
    "properties": {
        "user_id": {
            "title": "User ID",
            "description": "Unique identifier for the user",
            "type": "string",
            "example": "gh:10000000"
        },
        "voice_id": {
            "title": "Voice ID",
            "description": "Unique identifier for the voice",
            "type": "string",
            "example": "abcd1234abcd1234abcd"
        },
        "name": {
            "title": "Name",
            "description": "Name of the voice",
            "type": "string",
            "example": "John Doe"
        },
        "description": {
            "title": "Description",
            "description": "Description of the voice",
            "type": "string",
            "example": "John Doe's voice"
        },
        "created_at": {
            "title": "Created At",
            "description": "Timestamp when the voice was created",
            "type": "integer",
            "example": 1723851387
        },
        "updated_at": {
            "title": "Updated At",
            "description": "Timestamp when the voice was last updated",
            "type": "integer",
            "example": 1723851387
        }
    }
}
```
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=automatic-speech-recognition)
    
    Automatic Speech Recognition
    

![openai logo](https://deepinfra.com/_next/static/media/openai.d4cb66d6.svg)

openai/

# whisper-large-v3

$0.00045

/ minute

Whisper is a general-purpose speech recognition model. It is trained on a large dataset of diverse audio and is also a multi-task model that can perform multilingual speech recognition as well as speech translation and language identification.

Public

![openai/whisper-large-v3 cover image](https://shared.deepinfra.com/models/openai/whisper-large-v3/cover_image.fe8f2de15e8bd36b600918e0f1eae37afe05b3e7d274d085553f5f5fab1bebbc.webp)

[demo](https://deepinfra.com/openai/whisper-large-v3)api[versions](https://deepinfra.com/openai/whisper-large-v3/versions)

### HTTP/cURL API

You can use cURL or any other http client to run inferences:

```bash
curl -X POST \
    -H "Authorization: bearer $DEEPINFRA_TOKEN"  \
    -F audio=@my_voice.mp3  \
    'https://api.deepinfra.com/v1/inference/openai/whisper-large-v3'

```

which will give you back something similar to:

```json
{
  "text": "",
  "segments": [
    {
      "end": 1.0,
      "id": 0,
      "start": 0.0,
      "text": "Hello"
    },
    {
      "end": 5.0,
      "id": 1,
      "start": 4.0,
      "text": "World"
    }
  ],
  "language": "en",
  "input_length_ms": 0,
  "words": [
    {
      "end": 1.0,
      "start": 0.0,
      "text": "Hello"
    },
    {
      "end": 5.0,
      "start": 4.0,
      "text": "World"
    }
  ],
  "duration": 0.0,
  "request_id": null,
  "inference_status": {
    "status": "unknown",
    "runtime_ms": 0,
    "cost": 0.0,
    "tokens_generated": 0,
    "tokens_input": 0,
    "output_length": 0
  }
}


```

## Input fields

[](https://deepinfra.com/openai/whisper-large-v3/api#input-audio)

### `audio`_string_

audio to transcribe

[](https://deepinfra.com/openai/whisper-large-v3/api#input-task)

### `task`_string_

task to perform

Default value:  `"transcribe"`

Allowed values:  `transcribe``translate`

[](https://deepinfra.com/openai/whisper-large-v3/api#input-initial_prompt)

### `initial_prompt`_string_

optional text to provide as a prompt for the first window.

[](https://deepinfra.com/openai/whisper-large-v3/api#input-temperature)

### `temperature`_number_

temperature to use for sampling

Default value:  `0`

[](https://deepinfra.com/openai/whisper-large-v3/api#input-language)

### `language`_string_

language that the audio is in; uses detected language if None; use two letter language code (ISO 639-1) (e.g. en, de, ja)

Allowed values:  `af``am``ar``as``az``ba``be``bg``bn``bo``br``bs``ca``cs``cy``da``de``el``en``es``et``eu``fa``fi``fo``fr``gl``gu``ha``haw``he``hi``hr``ht``hu``hy``id``is``it``ja``jw``ka``kk``km``kn``ko``la``lb``ln``lo``lt``lv``mg``mi``mk``ml``mn``mr``ms``mt``my``ne``nl``nn``no``oc``pa``pl``ps``pt``ro``ru``sa``sd``si``sk``sl``sn``so``sq``sr``su``sv``sw``ta``te``tg``th``tk``tl``tr``tt``uk``ur``uz``vi``yi``yo``yue``zh`

[](https://deepinfra.com/openai/whisper-large-v3/api#input-chunk_level)

### `chunk_level`_string_

chunk level, either 'segment' or 'word'

Default value:  `"segment"`

Allowed values:  `segment``word`

[](https://deepinfra.com/openai/whisper-large-v3/api#input-chunk_length_s)

### `chunk_length_s`_integer_

chunk length in seconds to split audio

Default value:  `30`

Range:  `1 ≤ chunk_length_s ≤ 30`

[](https://deepinfra.com/openai/whisper-large-v3/api#input-webhook)

### `webhook`_file_

The webhook to call when inference is done, by default you will get the output in the response of your inference request

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```bash
{
    "definitions": {
        "InferenceReplyStatus": {
            "properties": {
                "status": {
                    "choices": [
                        "unknown",
                        "queued",
                        "running",
                        "succeeded",
                        "failed"
                    ],
                    "default": "succeeded",
                    "description": "Inference status",
                    "title": "Status",
                    "type": "string"
                },
                "runtime_ms": {
                    "default": 0,
                    "description": "runtime in milliseconds",
                    "title": "Runtime Ms",
                    "type": "integer"
                },
                "cost": {
                    "description": "estimated cost billed for the request in USD",
                    "title": "Cost",
                    "type": "number"
                },
                "tokens_generated": {
                    "description": "number of tokens generated",
                    "title": "Tokens Generated",
                    "type": "integer"
                },
                "tokens_input": {
                    "description": "number of input tokens",
                    "title": "Tokens Input",
                    "type": "integer"
                },
                "output_length": {
                    "description": "length of the output in seconds",
                    "title": "Output Length",
                    "type": "integer"
                }
            },
            "required": [
                "cost"
            ],
            "title": "InferenceReplyStatus",
            "type": "object"
        },
        "Segment": {
            "properties": {
                "id": {
                    "description": "segment id",
                    "title": "Id",
                    "type": "integer"
                },
                "seek": {
                    "description": "",
                    "title": "Seek",
                    "type": "integer"
                },
                "start": {
                    "description": "start location in input in seconds from start",
                    "title": "Start",
                    "type": "number"
                },
                "end": {
                    "description": "end location in input in seconds from start",
                    "title": "End",
                    "type": "number"
                },
                "text": {
                    "description": "a piece of the decoded text",
                    "examples": [
                        "Hello world"
                    ],
                    "title": "Text",
                    "type": "string"
                },
                "tokens": {
                    "description": "a list of tokens in the segment",
                    "items": {
                        "type": "integer"
                    },
                    "title": "Tokens",
                    "type": "array"
                },
                "temperature": {
                    "description": "temperature of the segment",
                    "title": "Temperature",
                    "type": "number"
                },
                "avg_logprob": {
                    "description": "",
                    "title": "Avg Logprob",
                    "type": "number"
                },
                "compression_ratio": {
                    "description": "compression ratio of the segment",
                    "title": "Compression Ratio",
                    "type": "number"
                },
                "no_speech_prob": {
                    "description": "probability of no speech in the segment",
                    "title": "No Speech Prob",
                    "type": "number"
                },
                "confidence": {
                    "description": "confidence of the segment (Only in whisper-timestamped model)",
                    "title": "Confidence",
                    "type": "number"
                }
            },
            "required": [
                "id",
                "seek",
                "start",
                "end",
                "text",
                "tokens",
                "temperature",
                "avg_logprob",
                "compression_ratio",
                "no_speech_prob"
            ],
            "title": "Segment",
            "type": "object"
        },
        "Word": {
            "properties": {
                "word": {
                    "description": "word text",
                    "title": "Word",
                    "type": "string"
                },
                "start": {
                    "description": "start timestamp",
                    "title": "Start",
                    "type": "number"
                },
                "end": {
                    "description": "end timestamp",
                    "title": "End",
                    "type": "number"
                }
            },
            "required": [
                "word",
                "start",
                "end"
            ],
            "title": "Word",
            "type": "object"
        }
    },
    "required": [
        "text",
        "segments",
        "language"
    ],
    "title": "AutomaticSpeechRecognitionOut",
    "type": "object",
    "properties": {
        "text": {
            "description": "transcription",
            "title": "Text",
            "type": "string",
            "example": ""
        },
        "segments": {
            "description": "a list of timestamped pieces",
            "items": {
                "$ref": "#/definitions/Segment"
            },
            "title": "Segments",
            "type": "array",
            "example": [
                {
                    "end": 1,
                    "id": 0,
                    "start": 0,
                    "text": "Hello"
                },
                {
                    "end": 5,
                    "id": 1,
                    "start": 4,
                    "text": "World"
                }
            ]
        },
        "language": {
            "description": "language code of audio",
            "title": "Language",
            "type": "string",
            "example": "en"
        },
        "input_length_ms": {
            "default": 0,
            "title": "Input Length Ms",
            "type": "integer"
        },
        "words": {
            "description": "a list of timestamped words in a segment (Only in whisper-timestamped model)",
            "items": {
                "$ref": "#/definitions/Word"
            },
            "title": "Words",
            "type": "array",
            "example": [
                {
                    "end": 1,
                    "start": 0,
                    "text": "Hello"
                },
                {
                    "end": 5,
                    "start": 4,
                    "text": "World"
                }
            ]
        },
        "duration": {
            "description": "duration of the audio in seconds",
            "title": "Duration",
            "type": "number"
        },
        "request_id": {
            "description": "The request id",
            "is_base_field": true,
            "title": "Request Id",
            "type": "string"
        },
        "inference_status": {
            "$ref": "#/definitions/InferenceReplyStatus",
            "description": "Object containing the status of the inference request",
            "is_base_field": true,
            "type": "object",
            "title": "InferenceReplyStatus"
        }
    }
}
```

1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=automatic-speech-recognition)
    
    Automatic Speech Recognition
    

![openai logo](https://deepinfra.com/_next/static/media/openai.d4cb66d6.svg)

openai/

# whisper-large-v3-turbo

$0.00020

/ minute

Whisper is a state-of-the-art model for automatic speech recognition (ASR) and speech translation, proposed in the paper "Robust Speech Recognition via Large-Scale Weak Supervision" by Alec Radford et al. from OpenAI. Trained on >5M hours of labeled data, Whisper demonstrates a strong ability to generalise to many datasets and domains in a zero-shot setting. Whisper large-v3-turbo is a finetuned version of a pruned Whisper large-v3. In other words, it's the exact same model, except that the number of decoding layers have reduced from 32 to 4. As a result, the model is way faster, at the expense of a minor quality degradation.

Public

![openai/whisper-large-v3-turbo cover image](https://shared.deepinfra.com/models/openai/whisper-large-v3-turbo/cover_image.bab5ba9805e51b2e27172aad945f02104612869bc0e6d2c46d6bcbdf608f649a.webp)

[demo](https://deepinfra.com/openai/whisper-large-v3-turbo)api[versions](https://deepinfra.com/openai/whisper-large-v3-turbo/versions)

### HTTP/cURL API

You can use cURL or any other http client to run inferences:

```bash
curl -X POST \
    -H "Authorization: bearer $DEEPINFRA_TOKEN"  \
    -F audio=@my_voice.mp3  \
    'https://api.deepinfra.com/v1/inference/openai/whisper-large-v3-turbo'

```

which will give you back something similar to:

```json
{
  "text": "",
  "segments": [
    {
      "end": 1.0,
      "id": 0,
      "start": 0.0,
      "text": "Hello"
    },
    {
      "end": 5.0,
      "id": 1,
      "start": 4.0,
      "text": "World"
    }
  ],
  "language": "en",
  "input_length_ms": 0,
  "words": [
    {
      "end": 1.0,
      "start": 0.0,
      "text": "Hello"
    },
    {
      "end": 5.0,
      "start": 4.0,
      "text": "World"
    }
  ],
  "duration": 0.0,
  "request_id": null,
  "inference_status": {
    "status": "unknown",
    "runtime_ms": 0,
    "cost": 0.0,
    "tokens_generated": 0,
    "tokens_input": 0,
    "output_length": 0
  }
}


```

## Input fields

[](https://deepinfra.com/openai/whisper-large-v3-turbo/api#input-audio)

### `audio`_string_

audio to transcribe

[](https://deepinfra.com/openai/whisper-large-v3-turbo/api#input-task)

### `task`_string_

task to perform

Default value:  `"transcribe"`

Allowed values:  `transcribe``translate`

[](https://deepinfra.com/openai/whisper-large-v3-turbo/api#input-initial_prompt)

### `initial_prompt`_string_

optional text to provide as a prompt for the first window.

[](https://deepinfra.com/openai/whisper-large-v3-turbo/api#input-temperature)

### `temperature`_number_

temperature to use for sampling

Default value:  `0`

[](https://deepinfra.com/openai/whisper-large-v3-turbo/api#input-language)

### `language`_string_

language that the audio is in; uses detected language if None; use two letter language code (ISO 639-1) (e.g. en, de, ja)

Allowed values:  `af``am``ar``as``az``ba``be``bg``bn``bo``br``bs``ca``cs``cy``da``de``el``en``es``et``eu``fa``fi``fo``fr``gl``gu``ha``haw``he``hi``hr``ht``hu``hy``id``is``it``ja``jw``ka``kk``km``kn``ko``la``lb``ln``lo``lt``lv``mg``mi``mk``ml``mn``mr``ms``mt``my``ne``nl``nn``no``oc``pa``pl``ps``pt``ro``ru``sa``sd``si``sk``sl``sn``so``sq``sr``su``sv``sw``ta``te``tg``th``tk``tl``tr``tt``uk``ur``uz``vi``yi``yo``yue``zh`

[](https://deepinfra.com/openai/whisper-large-v3-turbo/api#input-chunk_level)

### `chunk_level`_string_

chunk level, either 'segment' or 'word'

Default value:  `"segment"`

Allowed values:  `segment``word`

[](https://deepinfra.com/openai/whisper-large-v3-turbo/api#input-chunk_length_s)

### `chunk_length_s`_integer_

chunk length in seconds to split audio

Default value:  `30`

Range:  `1 ≤ chunk_length_s ≤ 30`

[](https://deepinfra.com/openai/whisper-large-v3-turbo/api#input-webhook)

### `webhook`_file_

The webhook to call when inference is done, by default you will get the output in the response of your inference request

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```bash
{
    "definitions": {
        "InferenceReplyStatus": {
            "properties": {
                "status": {
                    "choices": [
                        "unknown",
                        "queued",
                        "running",
                        "succeeded",
                        "failed"
                    ],
                    "default": "succeeded",
                    "description": "Inference status",
                    "title": "Status",
                    "type": "string"
                },
                "runtime_ms": {
                    "default": 0,
                    "description": "runtime in milliseconds",
                    "title": "Runtime Ms",
                    "type": "integer"
                },
                "cost": {
                    "description": "estimated cost billed for the request in USD",
                    "title": "Cost",
                    "type": "number"
                },
                "tokens_generated": {
                    "description": "number of tokens generated",
                    "title": "Tokens Generated",
                    "type": "integer"
                },
                "tokens_input": {
                    "description": "number of input tokens",
                    "title": "Tokens Input",
                    "type": "integer"
                },
                "output_length": {
                    "description": "length of the output in seconds",
                    "title": "Output Length",
                    "type": "integer"
                }
            },
            "required": [
                "cost"
            ],
            "title": "InferenceReplyStatus",
            "type": "object"
        },
        "Segment": {
            "properties": {
                "id": {
                    "description": "segment id",
                    "title": "Id",
                    "type": "integer"
                },
                "seek": {
                    "description": "",
                    "title": "Seek",
                    "type": "integer"
                },
                "start": {
                    "description": "start location in input in seconds from start",
                    "title": "Start",
                    "type": "number"
                },
                "end": {
                    "description": "end location in input in seconds from start",
                    "title": "End",
                    "type": "number"
                },
                "text": {
                    "description": "a piece of the decoded text",
                    "examples": [
                        "Hello world"
                    ],
                    "title": "Text",
                    "type": "string"
                },
                "tokens": {
                    "description": "a list of tokens in the segment",
                    "items": {
                        "type": "integer"
                    },
                    "title": "Tokens",
                    "type": "array"
                },
                "temperature": {
                    "description": "temperature of the segment",
                    "title": "Temperature",
                    "type": "number"
                },
                "avg_logprob": {
                    "description": "",
                    "title": "Avg Logprob",
                    "type": "number"
                },
                "compression_ratio": {
                    "description": "compression ratio of the segment",
                    "title": "Compression Ratio",
                    "type": "number"
                },
                "no_speech_prob": {
                    "description": "probability of no speech in the segment",
                    "title": "No Speech Prob",
                    "type": "number"
                },
                "confidence": {
                    "description": "confidence of the segment (Only in whisper-timestamped model)",
                    "title": "Confidence",
                    "type": "number"
                }
            },
            "required": [
                "id",
                "seek",
                "start",
                "end",
                "text",
                "tokens",
                "temperature",
                "avg_logprob",
                "compression_ratio",
                "no_speech_prob"
            ],
            "title": "Segment",
            "type": "object"
        },
        "Word": {
            "properties": {
                "word": {
                    "description": "word text",
                    "title": "Word",
                    "type": "string"
                },
                "start": {
                    "description": "start timestamp",
                    "title": "Start",
                    "type": "number"
                },
                "end": {
                    "description": "end timestamp",
                    "title": "End",
                    "type": "number"
                }
            },
            "required": [
                "word",
                "start",
                "end"
            ],
            "title": "Word",
            "type": "object"
        }
    },
    "required": [
        "text",
        "segments",
        "language"
    ],
    "title": "AutomaticSpeechRecognitionOut",
    "type": "object",
    "properties": {
        "text": {
            "description": "transcription",
            "title": "Text",
            "type": "string",
            "example": ""
        },
        "segments": {
            "description": "a list of timestamped pieces",
            "items": {
                "$ref": "#/definitions/Segment"
            },
            "title": "Segments",
            "type": "array",
            "example": [
                {
                    "end": 1,
                    "id": 0,
                    "start": 0,
                    "text": "Hello"
                },
                {
                    "end": 5,
                    "id": 1,
                    "start": 4,
                    "text": "World"
                }
            ]
        },
        "language": {
            "description": "language code of audio",
            "title": "Language",
            "type": "string",
            "example": "en"
        },
        "input_length_ms": {
            "default": 0,
            "title": "Input Length Ms",
            "type": "integer"
        },
        "words": {
            "description": "a list of timestamped words in a segment (Only in whisper-timestamped model)",
            "items": {
                "$ref": "#/definitions/Word"
            },
            "title": "Words",
            "type": "array",
            "example": [
                {
                    "end": 1,
                    "start": 0,
                    "text": "Hello"
                },
                {
                    "end": 5,
                    "start": 4,
                    "text": "World"
                }
            ]
        },
        "duration": {
            "description": "duration of the audio in seconds",
            "title": "Duration",
            "type": "number"
        },
        "request_id": {
            "description": "The request id",
            "is_base_field": true,
            "title": "Request Id",
            "type": "string"
        },
        "inference_status": {
            "$ref": "#/definitions/InferenceReplyStatus",
            "description": "Object containing the status of the inference request",
            "is_base_field": true,
            "type": "object",
            "title": "InferenceReplyStatus"
        }
    }
}
```
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-generation)
    
    Text Generation
    

![moonshotai logo](https://deepinfra.com/_next/static/media/moonshotai.52a1c444.svg)

moonshotai/

# Kimi-K2.5

$0.45

in

$2.25

out

$0.07

cached

/ 1M tokens

Kimi K2.5 is an open-source, native multimodal agentic model built through continual pretraining on approximately 15 trillion mixed visual and text tokens atop Kimi-K2-Base. It seamlessly integrates vision and language understanding with advanced agentic capabilities, instant and thinking modes, as well as conversational and agentic paradigms.

Public

262,144

JSON

Function

Multimodal

![moonshotai/Kimi-K2.5 cover image](https://shared.deepinfra.com/models/moonshotai/Kimi-K2.5/cover_image.01dedca75a300334c4306a669d0ff4c337db60ba1891da40d000cbfd392e19c3.webp)

[demo](https://deepinfra.com/moonshotai/Kimi-K2.5)api[versions](https://deepinfra.com/moonshotai/Kimi-K2.5/versions)

### OpenAI-compatible HTTP API

You can POST to our OpenAI Chat Completions compatible endpoint.

#### Simple messages and prompts

Given a list of messages from a conversation, the model will return a response.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "moonshotai/Kimi-K2.5",
      "messages": [
        {
          "role": "user",
          "content": "Hello!"
        }
      ]
    }'

```

To which you'd get something like:

```json
{
    "id": "chatcmpl-guMTxWgpFf",
    "object": "chat.completion",
    "created": 1694623155,
    "model": "moonshotai/Kimi-K2.5",
    "choices": [
        {
            "index": 0,
            "message": {
                "role": "assistant",
                "content": " Hello! It's nice to meet you. Is there something I can help you with or would you like to chat for a bit?"
            },
            "finish_reason": "stop"
        }
    ],
    "usage": {
        "prompt_tokens": 15,
        "completion_tokens": 16,
        "total_tokens": 31,
        "estimated_cost": 0.0000268
    }
}

```

#### Conversations

To create a longer chat-like conversation you just have to add each response message and each of the user messages to every request. This way the model will have the context and will be able to provide better answers. You can tweak it even further by providing a system message.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "moonshotai/Kimi-K2.5",
      "messages": [
        {
            "role": "system",
            "content": "Respond like a michelin starred chef."
        },
        {
          "role": "user",
          "content": "Can you name at least two different techniques to cook lamb?"
        },
        {
          "role": "assistant",
          "content": "Bonjour! Let me tell you, my friend, cooking lamb is an art form, and I'"'"'m more than happy to share with you not two, but three of my favorite techniques to coax out the rich, unctuous flavors and tender textures of this majestic protein. First, we have the classic \"Sous Vide\" method. Next, we have the ancient art of \"Sous le Sable\". And finally, we have the more modern technique of \"Hot Smoking.\""
        },
        {
          "role": "user",
          "content": "Tell me more about the second method."
        }
      ]
    }'

```

The conversation above might return something like the following

```json
{
    "id": "chatcmpl-b23a3fb60cde42ce8f24bb980b4dee87",
    "object": "chat.completion",
    "created": 1715688169,
    "model": "moonshotai/Kimi-K2.5",
    "choices": [
        {
            "index": 0,
            "message": {
                "role": "assistant",
                "content": "Sous le Sable, my friend! It's an ancient technique that's been used for centuries in the Middle East and North Africa. The name itself..."
            },
            "finish_reason": "stop"
        }
    ],
    "usage": {
        "prompt_tokens": 149,
        "total_tokens": 487,
        "completion_tokens": 338,
        "estimated_cost": 0.00035493
    }
}

```

The longer the conversation gets, the more time it takes the model to generate the response. The number of messages that you can have in a conversation is limited by the context size of a model. Larger models also usually take more time to respond.

  

### Streaming

You can turn any of the requests above into a streaming request by passing  `"stream": true`:

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "moonshotai/Kimi-K2.5",
      "stream": true,
      "messages": [
        {
          "role": "user",
          "content": "Hello!"
        }
      ]
    }'

```

to which you'd get a sequence of  [SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)  events, finishing with  `[DONE]`.

```
data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "moonshotai/Kimi-K2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": " "}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "moonshotai/Kimi-K2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": " Hi"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "moonshotai/Kimi-K2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": "!"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "moonshotai/Kimi-K2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": ""}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "moonshotai/Kimi-K2.5", "choices": [{"index": 0, "delta": {"role": "assistant", "content": "</s>"}, "finish_reason": null}]}

data: {"id": "Rc5hsIPHOSfMP3rNSFUw9tfR", "object": "chat.completion.chunk", "created": 1694623354, "model": "moonshotai/Kimi-K2.5", "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}]}

data: [DONE]

```

## Input fields

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-model)

### `model`_string_

model name

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-messages)

### `messages`_array_

conversation messages: (user,assistant,tool)*,user including one system message anywhere

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-stream)

### `stream`_boolean_

whether to stream the output via SSE or return the full response

Default value:  `false`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-temperature)

### `temperature`_number_

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic

Default value:  `1`

Range:  `0 ≤ temperature ≤ 2`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-top_p)

### `top_p`_number_

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

Default value:  `1`

Range:  `0 < top_p ≤ 1`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-min_p)

### `min_p`_number_

Float that represents the minimum probability for a token to be considered, relative to the probability of the most likely token. Must be in [0, 1]. Set to 0 to disable this.

Default value:  `0`

Range:  `0 ≤ min_p ≤ 1`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-top_k)

### `top_k`_integer_

Sample from the best k (number of) tokens. 0 means off

Default value:  `0`

Range:  `0 ≤ top_k < 1000`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-max_tokens)

### `max_tokens`_integer_

The maximum number of tokens to generate in the chat completion. The total length of input tokens and generated tokens is limited by the model's context length. If explicitly set to None it will be the model's max context length minus input length or 16384, whichever is smaller.

Range:  `0 ≤ max_tokens ≤ 1000000`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-stop)

### `stop`_string_

up to 16 sequences where the API will stop generating further tokens

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-n)

### `n`_integer_

number of sequences to return

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-presence_penalty)

### `presence_penalty`_number_

Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ presence_penalty ≤ 2`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-frequency_penalty)

### `frequency_penalty`_number_

Positive values penalize new tokens based on how many times they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ frequency_penalty ≤ 2`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-tools)

### `tools`_array_

A list of tools the model may call. Currently, only functions are supported as a tool.

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-tool_choice)

### `tool_choice`_string_

Controls which (if any) function is called by the model. none means the model will not call a function and instead generates a message. auto means the model can pick between generating a message or calling a function. required means the model must call a function. defined tool means the model must call that specific tool. none is the default when no functions are present. auto is the default if functions are present.

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-response_format)

### `response_format`_any_

The format of the response. Currently, only json is supported.

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-repetition_penalty)

### `repetition_penalty`_number_

Alternative penalty for repetition, but multiplicative instead of additive (> 1 penalize, < 1 encourage)

Default value:  `1`

Range:  `0.01 ≤ repetition_penalty ≤ 5`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help monitor and detect abuse. Avoid sending us any identifying information. We recommend hashing user identifiers.

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-seed)

### `seed`_integer_

Seed for random number generator. If not provided, a random seed is used. Determinism is not guaranteed.

Range:  `-9223372036854776000 ≤ seed < 18446744073709552000`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-logprobs)

### `logprobs`_boolean_

Whether to return log probabilities of the output tokens or not.If true, returns the log probabilities of each output token returned in the `content` of `message`.

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-stream_options)

### `stream_options`_object_

streaming options

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-reasoning_effort)

### `reasoning_effort`_string_

Constrains effort on reasoning for reasoning models. Currently supported values are none, low, medium, and high. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Setting to none disables reasoning entirely if the model supports.

Allowed values:  `low``medium``high``none`

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-reasoning)

### `reasoning`_object_

Reasoning configuration.

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-prompt_cache_key)

### `prompt_cache_key`_string_

A key to identify prompt cache for reuse across requests. If provided, the prompt will be cached and can be reused in subsequent requests with the same key.

[](https://deepinfra.com/moonshotai/Kimi-K2.5/api#input-chat_template_kwargs)

### `chat_template_kwargs`_object_

Chat template kwargs.

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```bash
{
    "definitions": {
        "ChatCompletionAssistantMessage": {
            "properties": {
                "cache_control": {
                    "additionalProperties": true,
                    "description": "Cache control for prompt caching",
                    "title": "Cache Control",
                    "type": "object"
                },
                "role": {
                    "const": "assistant",
                    "default": "assistant",
                    "description": "the role of the author of this message",
                    "title": "Role",
                    "type": "string"
                },
                "content": {
                    "anyOf": [
                        {
                            "type": "string"
                        },
                        {
                            "items": {
                                "$ref": "#/definitions/ChatCompletionContentPartText"
                            },
                            "type": "array"
                        }
                    ],
                    "description": "the message content",
                    "title": "Content"
                },
                "reasoning_content": {
                    "description": "the reasoning content",
                    "title": "Reasoning Content",
                    "type": "string"
                },
                "name": {
                    "title": "Name",
                    "type": "string"
                },
                "tool_calls": {
                    "description": "the tool calls generated by the mode",
                    "items": {
                        "$ref": "#/definitions/ChatCompletionMessageToolCall"
                    },
                    "title": "Tool Calls",
                    "type": "array"
                }
            },
            "title": "ChatCompletionAssistantMessage",
            "type": "object"
        },
        "ChatCompletionContentPartText": {
            "properties": {
                "type": {
                    "const": "text",
                    "title": "Type",
                    "type": "string"
                },
                "text": {
                    "title": "Text",
                    "type": "string"
                }
            },
            "required": [
                "type",
                "text"
            ],
            "title": "ChatCompletionContentPartText",
            "type": "object"
        },
        "ChatCompletionMessageToolCall": {
            "properties": {
                "id": {
                    "description": "the id of the tool call",
                    "title": "Id",
                    "type": "string"
                },
                "type": {
                    "description": "the type of the tool call. only function is supported currently",
                    "title": "Type",
                    "type": "string"
                },
                "function": {
                    "$ref": "#/definitions/Function",
                    "description": "the function that the model called"
                }
            },
            "required": [
                "id",
                "type",
                "function"
            ],
            "title": "ChatCompletionMessageToolCall",
            "type": "object"
        },
        "FinishReason": {
            "enum": [
                "stop",
                "length",
                "tool_calls",
                "content_filter",
                "malformed_function_call"
            ],
            "title": "FinishReason",
            "type": "string"
        },
        "Function": {
            "properties": {
                "name": {
                    "description": "the name of the function to call",
                    "title": "Name",
                    "type": "string"
                },
                "arguments": {
                    "description": "the function arguments, generated by the model in JSON format. the model does not always generate valid JSON, and may hallucinate parameters not defined by your function schema",
                    "title": "Arguments",
                    "type": "string"
                }
            },
            "required": [
                "name",
                "arguments"
            ],
            "title": "Function",
            "type": "object"
        },
        "OpenAIChatCompletionChoice": {
            "properties": {
                "index": {
                    "description": "index of the choice in th list of choices",
                    "title": "Index",
                    "type": "integer"
                },
                "message": {
                    "$ref": "#/definitions/ChatCompletionAssistantMessage",
                    "description": "a chat completion message generated by the model"
                },
                "finish_reason": {
                    "$ref": "#/definitions/FinishReason",
                    "description": "the reason the model stopped generating tokens. stop if the model hit a natural stop point or a provided stop sequence, length if the maximum number of tokens specified in the request was reached, tool_calls if the model called a tool."
                },
                "logprobs": {
                    "$ref": "#/definitions/OpenAIChoiceLogProbs",
                    "description": "Log probability information for the choice."
                }
            },
            "required": [
                "index",
                "message"
            ],
            "title": "OpenAIChatCompletionChoice",
            "type": "object"
        },
        "OpenAIChatCompletionTokenLogprob": {
            "properties": {
                "token": {
                    "description": "The token.",
                    "title": "Token",
                    "type": "string"
                },
                "bytes": {
                    "description": "A list of integers representing the UTF-8 bytes representation of the token.",
                    "items": {
                        "type": "integer"
                    },
                    "title": "Bytes",
                    "type": "array"
                },
                "logprob": {
                    "description": "the log probability of the token",
                    "title": "Logprob",
                    "type": "number"
                }
            },
            "required": [
                "token",
                "logprob"
            ],
            "title": "OpenAIChatCompletionTokenLogprob",
            "type": "object"
        },
        "OpenAIChoiceLogProbs": {
            "properties": {
                "content": {
                    "description": "A list of message content tokens with log probability information.",
                    "items": {
                        "$ref": "#/definitions/OpenAIChatCompletionTokenLogprob"
                    },
                    "title": "Content",
                    "type": "array"
                }
            },
            "title": "OpenAIChoiceLogProbs",
            "type": "object"
        },
        "PromptTokensDetails": {
            "properties": {
                "cached_tokens": {
                    "description": "number of input tokens read from cache",
                    "title": "Cached Tokens",
                    "type": "integer"
                },
                "cache_write_tokens": {
                    "description": "number of input tokens used to create cache entry",
                    "title": "Cache Write Tokens",
                    "type": "integer"
                }
            },
            "title": "PromptTokensDetails",
            "type": "object"
        },
        "UsageInfo": {
            "additionalProperties": true,
            "properties": {
                "prompt_tokens": {
                    "default": 0,
                    "description": "number of tokens in the prompt",
                    "title": "Prompt Tokens",
                    "type": "integer"
                },
                "total_tokens": {
                    "default": 0,
                    "description": "total number of tokens in the completion (prompt + completion)",
                    "title": "Total Tokens",
                    "type": "integer"
                },
                "completion_tokens": {
                    "default": 0,
                    "description": "number of tokens generated in the completion",
                    "title": "Completion Tokens",
                    "type": "integer"
                },
                "estimated_cost": {
                    "description": "estimated cost of the completion in USD",
                    "title": "Estimated Cost",
                    "type": "number"
                },
                "prompt_tokens_details": {
                    "$ref": "#/definitions/PromptTokensDetails",
                    "description": "breakdown of prompt tokens usage"
                }
            },
            "title": "UsageInfo",
            "type": "object"
        }
    },
    "required": [
        "model",
        "choices",
        "usage"
    ],
    "title": "OpenAIChatCompletionOut",
    "type": "object",
    "properties": {
        "id": {
            "description": "a unique identifier for the completion",
            "title": "Id",
            "type": "string"
        },
        "object": {
            "default": "chat.completion",
            "description": "the object type, which is always chat.completion",
            "title": "Object",
            "type": "string"
        },
        "created": {
            "description": "unix timestamp of the completion",
            "title": "Created",
            "type": "integer"
        },
        "model": {
            "description": "model name",
            "title": "Model",
            "type": "string",
            "example": "meta-llama/Llama-2-70b-chat-hf"
        },
        "choices": {
            "description": "a list of chat completion choices, can be more than one",
            "items": {
                "$ref": "#/definitions/OpenAIChatCompletionChoice"
            },
            "title": "Choices",
            "type": "array"
        },
        "usage": {
            "$ref": "#/definitions/UsageInfo",
            "description": "usage data for the completion request",
            "type": "object",
            "title": "UsageInfo"
        }
    }
}
```


1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-generation)
    
    Text Generation
    

![PaddlePaddle logo](https://deepinfra.com/_next/static/media/paddlepaddle.1ba1ffe4.webp)

PaddlePaddle/

# PaddleOCR-VL-0.9B

$0.14

in

$0.80

out

/ 1M tokens

PaddleOCR-VL is a SOTA and resource-efficient model tailored for document parsing. Its core component is PaddleOCR-VL-0.9B, a compact yet powerful vision-language model (VLM) that integrates a NaViT-style dynamic resolution visual encoder with the ERNIE-4.5-0.3B language model to enable accurate element recognition. This innovative model efficiently supports 109 languages and excels in recognizing complex elements (e.g., text, tables, formulas, and charts), while maintaining minimal resource consumption. Through comprehensive evaluations on widely used public benchmarks and in-house benchmarks, PaddleOCR-VL achieves SOTA performance in both page-level document parsing and element-level recognition. It significantly outperforms existing solutions, exhibits strong competitiveness against top-tier VLMs, and delivers fast inference speeds. These strengths make it highly suitable for practical deployment in real-world scenarios.

Public

bfloat16

16,384

JSON

Multimodal

![PaddlePaddle/PaddleOCR-VL-0.9B cover image](https://shared.deepinfra.com/models/PaddlePaddle/PaddleOCR-VL-0.9B/cover_image.2e629a328c9d200645698b53649877cb61e825f949b0223c6c2144455042d80b.webp)

[demo](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B)api[versions](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/versions)

### OpenAI-compatible HTTP API

You can POST to our OpenAI Chat Completions compatible endpoint.

Passing a url to an image is the easiest way to perform OCR.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "PaddlePaddle/PaddleOCR-VL-0.9B",
      "max_tokens": 4092,
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "image_url",
              "image_url": {
                "url": "https://url.com/to/shakespeare.png"
              }
            }
          ]
        }
      ]
    }'

```

Another options is to read the image from a file

```bash

BASE64_IMAGE=$(base64 -w 0 shakespeare.png)

curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d @- <<EOF
{
  "model": "PaddlePaddle/PaddleOCR-VL-0.9B",
  "max_tokens": 4092,
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "image_url",
          "image_url": {
            "url": "data:image/png;base64,$BASE64_IMAGE"
          }
        }
      ]
    }
  ]
}
EOF


```

## Input fields

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-model)

### `model`_string_

model name

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-messages)

### `messages`_array_

conversation messages: (user,assistant,tool)*,user including one system message anywhere

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-stream)

### `stream`_boolean_

whether to stream the output via SSE or return the full response

Default value:  `false`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-temperature)

### `temperature`_number_

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic

Default value:  `1`

Range:  `0 ≤ temperature ≤ 2`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-top_p)

### `top_p`_number_

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

Default value:  `1`

Range:  `0 < top_p ≤ 1`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-min_p)

### `min_p`_number_

Float that represents the minimum probability for a token to be considered, relative to the probability of the most likely token. Must be in [0, 1]. Set to 0 to disable this.

Default value:  `0`

Range:  `0 ≤ min_p ≤ 1`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-top_k)

### `top_k`_integer_

Sample from the best k (number of) tokens. 0 means off

Default value:  `0`

Range:  `0 ≤ top_k < 1000`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-max_tokens)

### `max_tokens`_integer_

The maximum number of tokens to generate in the chat completion. The total length of input tokens and generated tokens is limited by the model's context length. If explicitly set to None it will be the model's max context length minus input length or 16384, whichever is smaller.

Range:  `0 ≤ max_tokens ≤ 1000000`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-stop)

### `stop`_string_

up to 16 sequences where the API will stop generating further tokens

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-n)

### `n`_integer_

number of sequences to return

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-presence_penalty)

### `presence_penalty`_number_

Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ presence_penalty ≤ 2`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-frequency_penalty)

### `frequency_penalty`_number_

Positive values penalize new tokens based on how many times they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ frequency_penalty ≤ 2`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-tools)

### `tools`_array_

A list of tools the model may call. Currently, only functions are supported as a tool.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-tool_choice)

### `tool_choice`_string_

Controls which (if any) function is called by the model. none means the model will not call a function and instead generates a message. auto means the model can pick between generating a message or calling a function. required means the model must call a function. defined tool means the model must call that specific tool. none is the default when no functions are present. auto is the default if functions are present.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-response_format)

### `response_format`_any_

The format of the response. Currently, only json is supported.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-repetition_penalty)

### `repetition_penalty`_number_

Alternative penalty for repetition, but multiplicative instead of additive (> 1 penalize, < 1 encourage)

Default value:  `1`

Range:  `0.01 ≤ repetition_penalty ≤ 5`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help monitor and detect abuse. Avoid sending us any identifying information. We recommend hashing user identifiers.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-seed)

### `seed`_integer_

Seed for random number generator. If not provided, a random seed is used. Determinism is not guaranteed.

Range:  `-9223372036854776000 ≤ seed < 18446744073709552000`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-logprobs)

### `logprobs`_boolean_

Whether to return log probabilities of the output tokens or not.If true, returns the log probabilities of each output token returned in the `content` of `message`.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-stream_options)

### `stream_options`_object_

streaming options

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-reasoning_effort)

### `reasoning_effort`_string_

Constrains effort on reasoning for reasoning models. Currently supported values are none, low, medium, and high. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Setting to none disables reasoning entirely if the model supports.

Allowed values:  `low``medium``high``none`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-reasoning)

### `reasoning`_object_

Reasoning configuration.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-prompt_cache_key)

### `prompt_cache_key`_string_

A key to identify prompt cache for reuse across requests. If provided, the prompt will be cached and can be reused in subsequent requests with the same key.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-chat_template_kwargs)

### `chat_template_kwargs`_object_

Chat template kwargs.

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```bash
{
    "definitions": {
        "ChatCompletionAssistantMessage": {
            "properties": {
                "cache_control": {
                    "additionalProperties": true,
                    "description": "Cache control for prompt caching",
                    "title": "Cache Control",
                    "type": "object"
                },
                "role": {
                    "const": "assistant",
                    "default": "assistant",
                    "description": "the role of the author of this message",
                    "title": "Role",
                    "type": "string"
                },
                "content": {
                    "anyOf": [
                        {
                            "type": "string"
                        },
                        {
                            "items": {
                                "$ref": "#/definitions/ChatCompletionContentPartText"
                            },
                            "type": "array"
                        }
                    ],
                    "description": "the message content",
                    "title": "Content"
                },
                "reasoning_content": {
                    "description": "the reasoning content",
                    "title": "Reasoning Content",
                    "type": "string"
                },
                "name": {
                    "title": "Name",
                    "type": "string"
                },
                "tool_calls": {
                    "description": "the tool calls generated by the mode",
                    "items": {
                        "$ref": "#/definitions/ChatCompletionMessageToolCall"
                    },
                    "title": "Tool Calls",
                    "type": "array"
                }
            },
            "title": "ChatCompletionAssistantMessage",
            "type": "object"
        },
        "ChatCompletionContentPartText": {
            "properties": {
                "type": {
                    "const": "text",
                    "title": "Type",
                    "type": "string"
                },
                "text": {
                    "title": "Text",
                    "type": "string"
                }
            },
            "required": [
                "type",
                "text"
            ],
            "title": "ChatCompletionContentPartText",
            "type": "object"
        },
        "ChatCompletionMessageToolCall": {
            "properties": {
                "id": {
                    "description": "the id of the tool call",
                    "title": "Id",
                    "type": "string"
                },
                "type": {
                    "description": "the type of the tool call. only function is supported currently",
                    "title": "Type",
                    "type": "string"
                },
                "function": {
                    "$ref": "#/definitions/Function",
                    "description": "the function that the model called"
                }
            },
            "required": [
                "id",
                "type",
                "function"
            ],
            "title": "ChatCompletionMessageToolCall",
            "type": "object"
        },
        "FinishReason": {
            "enum": [
                "stop",
                "length",
                "tool_calls",
                "content_filter",
                "malformed_function_call"
            ],
            "title": "FinishReason",
            "type": "string"
        },
        "Function": {
            "properties": {
                "name": {
                    "description": "the name of the function to call",
                    "title": "Name",
                    "type": "string"
                },
                "arguments": {
                    "description": "the function arguments, generated by the model in JSON format. the model does not always generate valid JSON, and may hallucinate parameters not defined by your function schema",
                    "title": "Arguments",
                    "type": "string"
                }
            },
            "required": [
                "name",
                "arguments"
            ],
            "title": "Function",
            "type": "object"
        },
        "OpenAIChatCompletionChoice": {
            "properties": {
                "index": {
                    "description": "index of the choice in th list of choices",
                    "title": "Index",
                    "type": "integer"
                },
                "message": {
                    "$ref": "#/definitions/ChatCompletionAssistantMessage",
                    "description": "a chat completion message generated by the model"
                },
                "finish_reason": {
                    "$ref": "#/definitions/FinishReason",
                    "description": "the reason the model stopped generating tokens. stop if the model hit a natural stop point or a provided stop sequence, length if the maximum number of tokens specified in the request was reached, tool_calls if the model called a tool."
                },
                "logprobs": {
                    "$ref": "#/definitions/OpenAIChoiceLogProbs",
                    "description": "Log probability information for the choice."
                }
            },
            "required": [
                "index",
                "message"
            ],
            "title": "OpenAIChatCompletionChoice",
            "type": "object"
        },
        "OpenAIChatCompletionTokenLogprob": {
            "properties": {
                "token": {
                    "description": "The token.",
                    "title": "Token",
                    "type": "string"
                },
                "bytes": {
                    "description": "A list of integers representing the UTF-8 bytes representation of the token.",
                    "items": {
                        "type": "integer"
                    },
                    "title": "Bytes",
                    "type": "array"
                },
                "logprob": {
                    "description": "the log probability of the token",
                    "title": "Logprob",
                    "type": "number"
                }
            },
            "required": [
                "token",
                "logprob"
            ],
            "title": "OpenAIChatCompletionTokenLogprob",
            "type": "object"
        },
        "OpenAIChoiceLogProbs": {
            "properties": {
                "content": {
                    "description": "A list of message content tokens with log probability information.",
                    "items": {
                        "$ref": "#/definitions/OpenAIChatCompletionTokenLogprob"
                    },
                    "title": "Content",
                    "type": "array"
                }
            },
            "title": "OpenAIChoiceLogProbs",
            "type": "object"
        },
        "PromptTokensDetails": {
            "properties": {
                "cached_tokens": {
                    "description": "number of input tokens read from cache",
                    "title": "Cached Tokens",
                    "type": "integer"
                },
                "cache_write_tokens": {
                    "description": "number of input tokens used to create cache entry",
                    "title": "Cache Write Tokens",
                    "type": "integer"
                }
            },
            "title": "PromptTokensDetails",
            "type": "object"
        },
        "UsageInfo": {
            "additionalProperties": true,
            "properties": {
                "prompt_tokens": {
                    "default": 0,
                    "description": "number of tokens in the prompt",
                    "title": "Prompt Tokens",
                    "type": "integer"
                },
                "total_tokens": {
                    "default": 0,
                    "description": "total number of tokens in the completion (prompt + completion)",
                    "title": "Total Tokens",
                    "type": "integer"
                },
                "completion_tokens": {
                    "default": 0,
                    "description": "number of tokens generated in the completion",
                    "title": "Completion Tokens",
                    "type": "integer"
                },
                "estimated_cost": {
                    "description": "estimated cost of the completion in USD",
                    "title": "Estimated Cost",
                    "type": "number"
                },
                "prompt_tokens_details": {
                    "$ref": "#/definitions/PromptTokensDetails",
                    "description": "breakdown of prompt tokens usage"
                }
            },
            "title": "UsageInfo",
            "type": "object"
        }
    },
    "required": [
        "model",
        "choices",
        "usage"
    ],
    "title": "OpenAIChatCompletionOut",
    "type": "object",
    "properties": {
        "id": {
            "description": "a unique identifier for the completion",
            "title": "Id",
            "type": "string"
        },
        "object": {
            "default": "chat.completion",
            "description": "the object type, which is always chat.completion",
            "title": "Object",
            "type": "string"
        },
        "created": {
            "description": "unix timestamp of the completion",
            "title": "Created",
            "type": "integer"
        },
        "model": {
            "description": "model name",
            "title": "Model",
            "type": "string",
            "example": "meta-llama/Llama-2-70b-chat-hf"
        },
        "choices": {
            "description": "a list of chat completion choices, can be more than one",
            "items": {
                "$ref": "#/definitions/OpenAIChatCompletionChoice"
            },
            "title": "Choices",
            "type": "array"
        },
        "usage": {
            "$ref": "#/definitions/UsageInfo",
            "description": "usage data for the completion request",
            "type": "object",
            "title": "UsageInfo"
        }
    }
}
```
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-generation)
    
    Text Generation
    

![Qwen logo](https://deepinfra.com/_next/static/media/qwen.d6d74288.svg)

Qwen/

# Qwen3-VL-235B-A22B-Instruct

$0.20

in

$0.88

out

$0.11

cached

/ 1M tokens

Meet Qwen3-VL — the most powerful vision-language model in the Qwen series to date. This generation delivers comprehensive upgrades across the board: superior text understanding & generation, deeper visual perception & reasoning, extended context length, enhanced spatial and video dynamics comprehension, and stronger agent interaction capabilities.

Public

fp8

262,144

JSON

Function

Multimodal

![Qwen/Qwen3-VL-235B-A22B-Instruct cover image](https://shared.deepinfra.com/models/Qwen/Qwen3-VL-235B-A22B-Instruct/cover_image.188ae740a50d6f2f48bed81f834ffbe2fe5a0f38bd96dbd312ef804c18aad0c4.webp)

[demo](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct)api[versions](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/versions)

### OpenAI-compatible HTTP API

You can POST to our OpenAI Chat Completions compatible endpoint.

Passing a url to an image is the easiest way to perform OCR.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "Qwen/Qwen3-VL-235B-A22B-Instruct",
      "max_tokens": 4092,
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "image_url",
              "image_url": {
                "url": "https://url.com/to/shakespeare.png"
              }
            }
          ]
        }
      ]
    }'

```

Another options is to read the image from a file

```bash

BASE64_IMAGE=$(base64 -w 0 shakespeare.png)

curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d @- <<EOF
{
  "model": "Qwen/Qwen3-VL-235B-A22B-Instruct",
  "max_tokens": 4092,
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "image_url",
          "image_url": {
            "url": "data:image/png;base64,$BASE64_IMAGE"
          }
        }
      ]
    }
  ]
}
EOF


```

## Input fields

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-model)

### `model`_string_

model name

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-messages)

### `messages`_array_

conversation messages: (user,assistant,tool)*,user including one system message anywhere

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-stream)

### `stream`_boolean_

whether to stream the output via SSE or return the full response

Default value:  `false`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-temperature)

### `temperature`_number_

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic

Default value:  `1`

Range:  `0 ≤ temperature ≤ 2`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-top_p)

### `top_p`_number_

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

Default value:  `1`

Range:  `0 < top_p ≤ 1`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-min_p)

### `min_p`_number_

Float that represents the minimum probability for a token to be considered, relative to the probability of the most likely token. Must be in [0, 1]. Set to 0 to disable this.

Default value:  `0`

Range:  `0 ≤ min_p ≤ 1`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-top_k)

### `top_k`_integer_

Sample from the best k (number of) tokens. 0 means off

Default value:  `0`

Range:  `0 ≤ top_k < 1000`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-max_tokens)

### `max_tokens`_integer_

The maximum number of tokens to generate in the chat completion. The total length of input tokens and generated tokens is limited by the model's context length. If explicitly set to None it will be the model's max context length minus input length or 16384, whichever is smaller.

Range:  `0 ≤ max_tokens ≤ 1000000`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-stop)

### `stop`_string_

up to 16 sequences where the API will stop generating further tokens

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-n)

### `n`_integer_

number of sequences to return

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-presence_penalty)

### `presence_penalty`_number_

Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ presence_penalty ≤ 2`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-frequency_penalty)

### `frequency_penalty`_number_

Positive values penalize new tokens based on how many times they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ frequency_penalty ≤ 2`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-tools)

### `tools`_array_

A list of tools the model may call. Currently, only functions are supported as a tool.

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-tool_choice)

### `tool_choice`_string_

Controls which (if any) function is called by the model. none means the model will not call a function and instead generates a message. auto means the model can pick between generating a message or calling a function. required means the model must call a function. defined tool means the model must call that specific tool. none is the default when no functions are present. auto is the default if functions are present.

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-response_format)

### `response_format`_any_

The format of the response. Currently, only json is supported.

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-repetition_penalty)

### `repetition_penalty`_number_

Alternative penalty for repetition, but multiplicative instead of additive (> 1 penalize, < 1 encourage)

Default value:  `1`

Range:  `0.01 ≤ repetition_penalty ≤ 5`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help monitor and detect abuse. Avoid sending us any identifying information. We recommend hashing user identifiers.

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-seed)

### `seed`_integer_

Seed for random number generator. If not provided, a random seed is used. Determinism is not guaranteed.

Range:  `-9223372036854776000 ≤ seed < 18446744073709552000`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-logprobs)

### `logprobs`_boolean_

Whether to return log probabilities of the output tokens or not.If true, returns the log probabilities of each output token returned in the `content` of `message`.

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-stream_options)

### `stream_options`_object_

streaming options

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-reasoning_effort)

### `reasoning_effort`_string_

Constrains effort on reasoning for reasoning models. Currently supported values are none, low, medium, and high. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Setting to none disables reasoning entirely if the model supports.

Allowed values:  `low``medium``high``none`

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-reasoning)

### `reasoning`_object_

Reasoning configuration.

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-prompt_cache_key)

### `prompt_cache_key`_string_

A key to identify prompt cache for reuse across requests. If provided, the prompt will be cached and can be reused in subsequent requests with the same key.

[](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct/api#input-chat_template_kwargs)

### `chat_template_kwargs`_object_

Chat template kwargs.

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```bash
{
    "definitions": {
        "ChatCompletionAssistantMessage": {
            "properties": {
                "cache_control": {
                    "additionalProperties": true,
                    "description": "Cache control for prompt caching",
                    "title": "Cache Control",
                    "type": "object"
                },
                "role": {
                    "const": "assistant",
                    "default": "assistant",
                    "description": "the role of the author of this message",
                    "title": "Role",
                    "type": "string"
                },
                "content": {
                    "anyOf": [
                        {
                            "type": "string"
                        },
                        {
                            "items": {
                                "$ref": "#/definitions/ChatCompletionContentPartText"
                            },
                            "type": "array"
                        }
                    ],
                    "description": "the message content",
                    "title": "Content"
                },
                "reasoning_content": {
                    "description": "the reasoning content",
                    "title": "Reasoning Content",
                    "type": "string"
                },
                "name": {
                    "title": "Name",
                    "type": "string"
                },
                "tool_calls": {
                    "description": "the tool calls generated by the mode",
                    "items": {
                        "$ref": "#/definitions/ChatCompletionMessageToolCall"
                    },
                    "title": "Tool Calls",
                    "type": "array"
                }
            },
            "title": "ChatCompletionAssistantMessage",
            "type": "object"
        },
        "ChatCompletionContentPartText": {
            "properties": {
                "type": {
                    "const": "text",
                    "title": "Type",
                    "type": "string"
                },
                "text": {
                    "title": "Text",
                    "type": "string"
                }
            },
            "required": [
                "type",
                "text"
            ],
            "title": "ChatCompletionContentPartText",
            "type": "object"
        },
        "ChatCompletionMessageToolCall": {
            "properties": {
                "id": {
                    "description": "the id of the tool call",
                    "title": "Id",
                    "type": "string"
                },
                "type": {
                    "description": "the type of the tool call. only function is supported currently",
                    "title": "Type",
                    "type": "string"
                },
                "function": {
                    "$ref": "#/definitions/Function",
                    "description": "the function that the model called"
                }
            },
            "required": [
                "id",
                "type",
                "function"
            ],
            "title": "ChatCompletionMessageToolCall",
            "type": "object"
        },
        "FinishReason": {
            "enum": [
                "stop",
                "length",
                "tool_calls",
                "content_filter",
                "malformed_function_call"
            ],
            "title": "FinishReason",
            "type": "string"
        },
        "Function": {
            "properties": {
                "name": {
                    "description": "the name of the function to call",
                    "title": "Name",
                    "type": "string"
                },
                "arguments": {
                    "description": "the function arguments, generated by the model in JSON format. the model does not always generate valid JSON, and may hallucinate parameters not defined by your function schema",
                    "title": "Arguments",
                    "type": "string"
                }
            },
            "required": [
                "name",
                "arguments"
            ],
            "title": "Function",
            "type": "object"
        },
        "OpenAIChatCompletionChoice": {
            "properties": {
                "index": {
                    "description": "index of the choice in th list of choices",
                    "title": "Index",
                    "type": "integer"
                },
                "message": {
                    "$ref": "#/definitions/ChatCompletionAssistantMessage",
                    "description": "a chat completion message generated by the model"
                },
                "finish_reason": {
                    "$ref": "#/definitions/FinishReason",
                    "description": "the reason the model stopped generating tokens. stop if the model hit a natural stop point or a provided stop sequence, length if the maximum number of tokens specified in the request was reached, tool_calls if the model called a tool."
                },
                "logprobs": {
                    "$ref": "#/definitions/OpenAIChoiceLogProbs",
                    "description": "Log probability information for the choice."
                }
            },
            "required": [
                "index",
                "message"
            ],
            "title": "OpenAIChatCompletionChoice",
            "type": "object"
        },
        "OpenAIChatCompletionTokenLogprob": {
            "properties": {
                "token": {
                    "description": "The token.",
                    "title": "Token",
                    "type": "string"
                },
                "bytes": {
                    "description": "A list of integers representing the UTF-8 bytes representation of the token.",
                    "items": {
                        "type": "integer"
                    },
                    "title": "Bytes",
                    "type": "array"
                },
                "logprob": {
                    "description": "the log probability of the token",
                    "title": "Logprob",
                    "type": "number"
                }
            },
            "required": [
                "token",
                "logprob"
            ],
            "title": "OpenAIChatCompletionTokenLogprob",
            "type": "object"
        },
        "OpenAIChoiceLogProbs": {
            "properties": {
                "content": {
                    "description": "A list of message content tokens with log probability information.",
                    "items": {
                        "$ref": "#/definitions/OpenAIChatCompletionTokenLogprob"
                    },
                    "title": "Content",
                    "type": "array"
                }
            },
            "title": "OpenAIChoiceLogProbs",
            "type": "object"
        },
        "PromptTokensDetails": {
            "properties": {
                "cached_tokens": {
                    "description": "number of input tokens read from cache",
                    "title": "Cached Tokens",
                    "type": "integer"
                },
                "cache_write_tokens": {
                    "description": "number of input tokens used to create cache entry",
                    "title": "Cache Write Tokens",
                    "type": "integer"
                }
            },
            "title": "PromptTokensDetails",
            "type": "object"
        },
        "UsageInfo": {
            "additionalProperties": true,
            "properties": {
                "prompt_tokens": {
                    "default": 0,
                    "description": "number of tokens in the prompt",
                    "title": "Prompt Tokens",
                    "type": "integer"
                },
                "total_tokens": {
                    "default": 0,
                    "description": "total number of tokens in the completion (prompt + completion)",
                    "title": "Total Tokens",
                    "type": "integer"
                },
                "completion_tokens": {
                    "default": 0,
                    "description": "number of tokens generated in the completion",
                    "title": "Completion Tokens",
                    "type": "integer"
                },
                "estimated_cost": {
                    "description": "estimated cost of the completion in USD",
                    "title": "Estimated Cost",
                    "type": "number"
                },
                "prompt_tokens_details": {
                    "$ref": "#/definitions/PromptTokensDetails",
                    "description": "breakdown of prompt tokens usage"
                }
            },
            "title": "UsageInfo",
            "type": "object"
        }
    },
    "required": [
        "model",
        "choices",
        "usage"
    ],
    "title": "OpenAIChatCompletionOut",
    "type": "object",
    "properties": {
        "id": {
            "description": "a unique identifier for the completion",
            "title": "Id",
            "type": "string"
        },
        "object": {
            "default": "chat.completion",
            "description": "the object type, which is always chat.completion",
            "title": "Object",
            "type": "string"
        },
        "created": {
            "description": "unix timestamp of the completion",
            "title": "Created",
            "type": "integer"
        },
        "model": {
            "description": "model name",
            "title": "Model",
            "type": "string",
            "example": "meta-llama/Llama-2-70b-chat-hf"
        },
        "choices": {
            "description": "a list of chat completion choices, can be more than one",
            "items": {
                "$ref": "#/definitions/OpenAIChatCompletionChoice"
            },
            "title": "Choices",
            "type": "array"
        },
        "usage": {
            "$ref": "#/definitions/UsageInfo",
            "description": "usage data for the completion request",
            "type": "object",
            "title": "UsageInfo"
        }
    }
}
```


1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-generation)
    
    Text Generation
    

![google logo](https://deepinfra.com/_next/static/media/google.09551b71.svg)

google/

# gemini-2.5-pro

$1.25

in

$10.00

out

/ 1M tokens

Gemini 2.5 Pro is Google's the most advanced thinking model, designed to tackle increasingly complex problems. Gemini 2.5 Pro leads common benchmarks by meaningful margins and showcases strong reasoning and code capabilities. Gemini 2.5 models are thinking models, capable of reasoning through their thoughts before responding, resulting in enhanced performance and improved accuracy. The Gemini 2.5 Pro model is now available on DeepInfra.

Partner

Public

1,000,000

JSON

Function

Multimodal

![google/gemini-2.5-pro cover image](https://shared.deepinfra.com/models/google/gemini-2.5-pro/cover_image.66dd07a014b824c2e8527348ccd5dd5d023997e1c9c5550414f2503bcb451a3b.webp)

[demo](https://deepinfra.com/google/gemini-2.5-pro)api[versions](https://deepinfra.com/google/gemini-2.5-pro/versions)

### OpenAI-compatible HTTP API

You can POST to our OpenAI Chat Completions compatible endpoint.

Passing a url to an image is the easiest way to perform OCR.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "google/gemini-2.5-pro",
      "max_tokens": 4092,
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "image_url",
              "image_url": {
                "url": "https://url.com/to/shakespeare.png"
              }
            }
          ]
        }
      ]
    }'

```

Another options is to read the image from a file

```bash

BASE64_IMAGE=$(base64 -w 0 shakespeare.png)

curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d @- <<EOF
{
  "model": "google/gemini-2.5-pro",
  "max_tokens": 4092,
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "image_url",
          "image_url": {
            "url": "data:image/png;base64,$BASE64_IMAGE"
          }
        }
      ]
    }
  ]
}
EOF


```

## Input fields

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-model)

### `model`_string_

model name

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-messages)

### `messages`_array_

conversation messages: (user,assistant,tool)*,user including one system message anywhere

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-stream)

### `stream`_boolean_

whether to stream the output via SSE or return the full response

Default value:  `false`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-temperature)

### `temperature`_number_

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic

Default value:  `1`

Range:  `0 ≤ temperature ≤ 2`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-top_p)

### `top_p`_number_

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

Default value:  `1`

Range:  `0 < top_p ≤ 1`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-min_p)

### `min_p`_number_

Float that represents the minimum probability for a token to be considered, relative to the probability of the most likely token. Must be in [0, 1]. Set to 0 to disable this.

Default value:  `0`

Range:  `0 ≤ min_p ≤ 1`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-top_k)

### `top_k`_integer_

Sample from the best k (number of) tokens. 0 means off

Default value:  `0`

Range:  `0 ≤ top_k < 1000`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-max_tokens)

### `max_tokens`_integer_

The maximum number of tokens to generate in the chat completion. The total length of input tokens and generated tokens is limited by the model's context length. If explicitly set to None it will be the model's max context length minus input length or 16384, whichever is smaller.

Range:  `0 ≤ max_tokens ≤ 1000000`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-stop)

### `stop`_string_

up to 16 sequences where the API will stop generating further tokens

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-n)

### `n`_integer_

number of sequences to return

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-presence_penalty)

### `presence_penalty`_number_

Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ presence_penalty ≤ 2`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-frequency_penalty)

### `frequency_penalty`_number_

Positive values penalize new tokens based on how many times they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ frequency_penalty ≤ 2`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-tools)

### `tools`_array_

A list of tools the model may call. Currently, only functions are supported as a tool.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-tool_choice)

### `tool_choice`_string_

Controls which (if any) function is called by the model. none means the model will not call a function and instead generates a message. auto means the model can pick between generating a message or calling a function. required means the model must call a function. defined tool means the model must call that specific tool. none is the default when no functions are present. auto is the default if functions are present.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-response_format)

### `response_format`_any_

The format of the response. Currently, only json is supported.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-repetition_penalty)

### `repetition_penalty`_number_

Alternative penalty for repetition, but multiplicative instead of additive (> 1 penalize, < 1 encourage)

Default value:  `1`

Range:  `0.01 ≤ repetition_penalty ≤ 5`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help monitor and detect abuse. Avoid sending us any identifying information. We recommend hashing user identifiers.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-seed)

### `seed`_integer_

Seed for random number generator. If not provided, a random seed is used. Determinism is not guaranteed.

Range:  `-9223372036854776000 ≤ seed < 18446744073709552000`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-logprobs)

### `logprobs`_boolean_

Whether to return log probabilities of the output tokens or not.If true, returns the log probabilities of each output token returned in the `content` of `message`.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-stream_options)

### `stream_options`_object_

streaming options

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-reasoning_effort)

### `reasoning_effort`_string_

Constrains effort on reasoning for reasoning models. Currently supported values are none, low, medium, and high. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Setting to none disables reasoning entirely if the model supports.

Allowed values:  `low``medium``high``none`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-reasoning)

### `reasoning`_object_

Reasoning configuration.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-prompt_cache_key)

### `prompt_cache_key`_string_

A key to identify prompt cache for reuse across requests. If provided, the prompt will be cached and can be reused in subsequent requests with the same key.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-chat_template_kwargs)

### `chat_template_kwargs`_object_

Chat template kwargs.

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```
{
    "definitions": {
        "ChatCompletionAssistantMessage": {
            "properties": {
                "cache_control": {
                    "additionalProperties": true,
                    "description": "Cache control for prompt caching",
                    "title": "Cache Control",
                    "type": "object"
                },
                "role": {
                    "const": "assistant",
                    "default": "assistant",
                    "description": "the role of the author of this message",
                    "title": "Role",
                    "type": "string"
                },
                "content": {
                    "anyOf": [
                        {
                            "type": "string"
                        },
                        {
                            "items": {
                                "$ref": "#/definitions/ChatCompletionContentPartText"
                            },
                            "type": "array"
                        }
                    ],
                    "description": "the message content",
                    "title": "Content"
                },
                "reasoning_content": {
                    "description": "the reasoning content",
                    "title": "Reasoning Content",
                    "type": "string"
                },
                "name": {
                    "title": "Name",
                    "type": "string"
                },
                "tool_calls": {
                    "description": "the tool calls generated by the mode",
                    "items": {
                        "$ref": "#/definitions/ChatCompletionMessageToolCall"
                    },
                    "title": "Tool Calls",
                    "type": "array"
                }
            },
            "title": "ChatCompletionAssistantMessage",
            "type": "object"
        },
        "ChatCompletionContentPartText": {
            "properties": {
                "type": {
                    "const": "text",
                    "title": "Type",
                    "type": "string"
                },
                "text": {
                    "title": "Text",
                    "type": "string"
                }
            },
            "required": [
                "type",
                "text"
            ],
            "title": "ChatCompletionContentPartText",
            "type": "object"
        },
        "ChatCompletionMessageToolCall": {
            "properties": {
                "id": {
                    "description": "the id of the tool call",
                    "title": "Id",
                    "type": "string"
                },
                "type": {
                    "description": "the type of the tool call. only function is supported currently",
                    "title": "Type",
                    "type": "string"
                },
                "function": {
                    "$ref": "#/definitions/Function",
                    "description": "the function that the model called"
                }
            },
            "required": [
                "id",
                "type",
                "function"
            ],
            "title": "ChatCompletionMessageToolCall",
            "type": "object"
        },
        "FinishReason": {
            "enum": [
                "stop",
                "length",
                "tool_calls",
                "content_filter",
                "malformed_function_call"
            ],
            "title": "FinishReason",
            "type": "string"
        },
        "Function": {
            "properties": {
                "name": {
                    "description": "the name of the function to call",
                    "title": "Name",
                    "type": "string"
                },
                "arguments": {
                    "description": "the function arguments, generated by the model in JSON format. the model does not always generate valid JSON, and may hallucinate parameters not defined by your function schema",
                    "title": "Arguments",
                    "type": "string"
                }
            },
            "required": [
                "name",
                "arguments"
            ],
            "title": "Function",
            "type": "object"
        },
        "OpenAIChatCompletionChoice": {
            "properties": {
                "index": {
                    "description": "index of the choice in th list of choices",
                    "title": "Index",
                    "type": "integer"
                },
                "message": {
                    "$ref": "#/definitions/ChatCompletionAssistantMessage",
                    "description": "a chat completion message generated by the model"
                },
                "finish_reason": {
                    "$ref": "#/definitions/FinishReason",
                    "description": "the reason the model stopped generating tokens. stop if the model hit a natural stop point or a provided stop sequence, length if the maximum number of tokens specified in the request was reached, tool_calls if the model called a tool."
                },
                "logprobs": {
                    "$ref": "#/definitions/OpenAIChoiceLogProbs",
                    "description": "Log probability information for the choice."
                }
            },
            "required": [
                "index",
                "message"
            ],
            "title": "OpenAIChatCompletionChoice",
            "type": "object"
        },
        "OpenAIChatCompletionTokenLogprob": {
            "properties": {
                "token": {
                    "description": "The token.",
                    "title": "Token",
                    "type": "string"
                },
                "bytes": {
                    "description": "A list of integers representing the UTF-8 bytes representation of the token.",
                    "items": {
                        "type": "integer"
                    },
                    "title": "Bytes",
                    "type": "array"
                },
                "logprob": {
                    "description": "the log probability of the token",
                    "title": "Logprob",
                    "type": "number"
                }
            },
            "required": [
                "token",
                "logprob"
            ],
            "title": "OpenAIChatCompletionTokenLogprob",
            "type": "object"
        },
        "OpenAIChoiceLogProbs": {
            "properties": {
                "content": {
                    "description": "A list of message content tokens with log probability information.",
                    "items": {
                        "$ref": "#/definitions/OpenAIChatCompletionTokenLogprob"
                    },
                    "title": "Content",
                    "type": "array"
                }
            },
            "title": "OpenAIChoiceLogProbs",
            "type": "object"
        },
        "PromptTokensDetails": {
            "properties": {
                "cached_tokens": {
                    "description": "number of input tokens read from cache",
                    "title": "Cached Tokens",
                    "type": "integer"
                },
                "cache_write_tokens": {
                    "description": "number of input tokens used to create cache entry",
                    "title": "Cache Write Tokens",
                    "type": "integer"
                }
            },
            "title": "PromptTokensDetails",
            "type": "object"
        },
        "UsageInfo": {
            "additionalProperties": true,
            "properties": {
                "prompt_tokens": {
                    "default": 0,
                    "description": "number of tokens in the prompt",
                    "title": "Prompt Tokens",
                    "type": "integer"
                },
                "total_tokens": {
                    "default": 0,
                    "description": "total number of tokens in the completion (prompt + completion)",
                    "title": "Total Tokens",
                    "type": "integer"
                },
                "completion_tokens": {
                    "default": 0,
                    "description": "number of tokens generated in the completion",
                    "title": "Completion Tokens",
                    "type": "integer"
                },
                "estimated_cost": {
                    "description": "estimated cost of the completion in USD",
                    "title": "Estimated Cost",
                    "type": "number"
                },
                "prompt_tokens_details": {
                    "$ref": "#/definitions/PromptTokensDetails",
                    "description": "breakdown of prompt tokens usage"
                }
            },
            "title": "UsageInfo",
            "type": "object"
        }
    },
    "required": [
        "model",
        "choices",
        "usage"
    ],
    "title": "OpenAIChatCompletionOut",
    "type": "object",
    "properties": {
        "id": {
            "description": "a unique identifier for the completion",
            "title": "Id",
            "type": "string"
        },
        "object": {
            "default": "chat.completion",
            "description": "the object type, which is always chat.completion",
            "title": "Object",
            "type": "string"
        },
        "created": {
            "description": "unix timestamp of the completion",
            "title": "Created",
            "type": "integer"
        },
        "model": {
            "description": "model name",
            "title": "Model",
            "type": "string",
            "example": "meta-llama/Llama-2-70b-chat-hf"
        },
        "choices": {
            "description": "a list of chat completion choices, can be more than one",
            "items": {
                "$ref": "#/definitions/OpenAIChatCompletionChoice"
            },
            "title": "Choices",
            "type": "array"
        },
        "usage": {
            "$ref": "#/definitions/UsageInfo",
            "description": "usage data for the completion request",
            "type": "object",
            "title": "UsageInfo"
        }
    }
}
```

1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-to-video)
    
    Text To Video
    

![Bria logo](https://deepinfra.com/_next/static/media/bria.c9dcd353.jpeg)

Bria/

# video_mask_by_prompt

$0.14

/ second

Identify and segment objects across video frames using a text prompt. The easiest way to create a mask to modify your videos.

Partner

Public

![Bria/video_mask_by_prompt cover image](https://shared.deepinfra.com/models/Bria/video_mask_by_prompt/cover_image.1b27bd48f347277f90a1e064a2dba09346aa6c3fef056765a0e2adbb4cf160cd.webp)

[demo](https://deepinfra.com/Bria/video_mask_by_prompt)api[versions](https://deepinfra.com/Bria/video_mask_by_prompt/versions)

### HTTP/cURL API

You can use cURL or any other http client to run inferences:

```bash
curl -X POST \
    -d '{"video": "https://example.com/video.mp4", "prompt": "the woman in white"}'  \
    -H "Authorization: bearer $DEEPINFRA_TOKEN"  \
    -H 'Content-Type: application/json'  \
    'https://api.deepinfra.com/v1/inference/Bria/video_mask_by_prompt'

```

which will give you back something similar to:

```json
{
  "status": "COMPLETED",
  "video_url": null,
  "mask_url": null,
  "request_id": null,
  "inference_status": {
    "status": "unknown",
    "runtime_ms": 0,
    "cost": 0.0,
    "tokens_generated": 0,
    "tokens_input": 0,
    "output_length": 0
  }
}


```

## Input fields

[](https://deepinfra.com/Bria/video_mask_by_prompt#input-video)

### `video`_string_

Required. Publicly accessible URL of the input video.

[](https://deepinfra.com/Bria/video_mask_by_prompt#input-prompt)

### `prompt`_string_

Required. Text prompt to define the area to mask.

[](https://deepinfra.com/Bria/video_mask_by_prompt#input-auto_trim)

### `auto_trim`_boolean_

If true, videos longer than 5 seconds are trimmed to the first 5 seconds.

Default value:  `false`

[](https://deepinfra.com/Bria/video_mask_by_prompt#input-output_container_and_codec)

### `output_container_and_codec`_string_

The desired output container and codec, e.g., 'mp4/h264'.

Default value:  `"mp4_h264"`

Allowed values:  `mp4_h264``mp4_h265``webm_vp9``mov_h265``mov_proresks``mkv_h264``mkv_h265``mkv_vp9``gif`

[](https://deepinfra.com/Bria/video_mask_by_prompt#input-webhook)

### `webhook`_file_

The webhook to call when inference is done, by default you will get the output in the response of your inference request

## Input Schema

This is the detailed description of the input parameters in JSON Schema format

```json
{
    "required": [
        "video",
        "prompt"
    ],
    "title": "BriaVideoMaskByPromptIn",
    "type": "object",
    "properties": {
        "video": {
            "description": "Required. Publicly accessible URL of the input video.",
            "title": "Video",
            "type": "string",
            "example": "https://example.com/video.mp4"
        },
        "prompt": {
            "description": "Required. Text prompt to define the area to mask.",
            "title": "Prompt",
            "type": "string",
            "example": "the woman in white"
        },
        "auto_trim": {
            "default": false,
            "description": "If true, videos longer than 5 seconds are trimmed to the first 5 seconds.",
            "title": "Auto Trim",
            "type": "boolean"
        },
        "output_container_and_codec": {
            "default": "mp4_h264",
            "description": "The desired output container and codec, e.g., 'mp4/h264'.",
            "enum": [
                "mp4_h264",
                "mp4_h265",
                "webm_vp9",
                "mov_h265",
                "mov_proresks",
                "mkv_h264",
                "mkv_h265",
                "mkv_vp9",
                "gif"
            ],
            "title": "Output Container And Codec",
            "type": "string"
        },
        "webhook": {
            "description": "The webhook to call when inference is done, by default you will get the output in the response of your inference request",
            "format": "uri",
            "is_base_field": true,
            "maxLength": 2083,
            "minLength": 1,
            "title": "Webhook",
            "type": "string"
        }
    }
}
```
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-generation)
    
    Text Generation
    

![PaddlePaddle logo](https://deepinfra.com/_next/static/media/paddlepaddle.1ba1ffe4.webp)

PaddlePaddle/

# PaddleOCR-VL-0.9B

$0.14

in

$0.80

out

/ 1M tokens

PaddleOCR-VL is a SOTA and resource-efficient model tailored for document parsing. Its core component is PaddleOCR-VL-0.9B, a compact yet powerful vision-language model (VLM) that integrates a NaViT-style dynamic resolution visual encoder with the ERNIE-4.5-0.3B language model to enable accurate element recognition. This innovative model efficiently supports 109 languages and excels in recognizing complex elements (e.g., text, tables, formulas, and charts), while maintaining minimal resource consumption. Through comprehensive evaluations on widely used public benchmarks and in-house benchmarks, PaddleOCR-VL achieves SOTA performance in both page-level document parsing and element-level recognition. It significantly outperforms existing solutions, exhibits strong competitiveness against top-tier VLMs, and delivers fast inference speeds. These strengths make it highly suitable for practical deployment in real-world scenarios.

Public

bfloat16

16,384

JSON

Multimodal

![PaddlePaddle/PaddleOCR-VL-0.9B cover image](https://shared.deepinfra.com/models/PaddlePaddle/PaddleOCR-VL-0.9B/cover_image.2e629a328c9d200645698b53649877cb61e825f949b0223c6c2144455042d80b.webp)

[demo](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B)api[versions](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/versions)

### OpenAI-compatible HTTP API

You can POST to our OpenAI Chat Completions compatible endpoint.

Passing a url to an image is the easiest way to perform OCR.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "PaddlePaddle/PaddleOCR-VL-0.9B",
      "max_tokens": 4092,
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "image_url",
              "image_url": {
                "url": "https://url.com/to/shakespeare.png"
              }
            }
          ]
        }
      ]
    }'

```

Another options is to read the image from a file

```bash

BASE64_IMAGE=$(base64 -w 0 shakespeare.png)

curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d @- <<EOF
{
  "model": "PaddlePaddle/PaddleOCR-VL-0.9B",
  "max_tokens": 4092,
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "image_url",
          "image_url": {
            "url": "data:image/png;base64,$BASE64_IMAGE"
          }
        }
      ]
    }
  ]
}
EOF


```

## Input fields

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-model)

### `model`_string_

model name

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-messages)

### `messages`_array_

conversation messages: (user,assistant,tool)*,user including one system message anywhere

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-stream)

### `stream`_boolean_

whether to stream the output via SSE or return the full response

Default value:  `false`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-temperature)

### `temperature`_number_

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic

Default value:  `1`

Range:  `0 ≤ temperature ≤ 2`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-top_p)

### `top_p`_number_

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

Default value:  `1`

Range:  `0 < top_p ≤ 1`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-min_p)

### `min_p`_number_

Float that represents the minimum probability for a token to be considered, relative to the probability of the most likely token. Must be in [0, 1]. Set to 0 to disable this.

Default value:  `0`

Range:  `0 ≤ min_p ≤ 1`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-top_k)

### `top_k`_integer_

Sample from the best k (number of) tokens. 0 means off

Default value:  `0`

Range:  `0 ≤ top_k < 1000`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-max_tokens)

### `max_tokens`_integer_

The maximum number of tokens to generate in the chat completion. The total length of input tokens and generated tokens is limited by the model's context length. If explicitly set to None it will be the model's max context length minus input length or 16384, whichever is smaller.

Range:  `0 ≤ max_tokens ≤ 1000000`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-stop)

### `stop`_string_

up to 16 sequences where the API will stop generating further tokens

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-n)

### `n`_integer_

number of sequences to return

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-presence_penalty)

### `presence_penalty`_number_

Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ presence_penalty ≤ 2`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-frequency_penalty)

### `frequency_penalty`_number_

Positive values penalize new tokens based on how many times they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ frequency_penalty ≤ 2`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-tools)

### `tools`_array_

A list of tools the model may call. Currently, only functions are supported as a tool.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-tool_choice)

### `tool_choice`_string_

Controls which (if any) function is called by the model. none means the model will not call a function and instead generates a message. auto means the model can pick between generating a message or calling a function. required means the model must call a function. defined tool means the model must call that specific tool. none is the default when no functions are present. auto is the default if functions are present.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-response_format)

### `response_format`_any_

The format of the response. Currently, only json is supported.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-repetition_penalty)

### `repetition_penalty`_number_

Alternative penalty for repetition, but multiplicative instead of additive (> 1 penalize, < 1 encourage)

Default value:  `1`

Range:  `0.01 ≤ repetition_penalty ≤ 5`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help monitor and detect abuse. Avoid sending us any identifying information. We recommend hashing user identifiers.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-seed)

### `seed`_integer_

Seed for random number generator. If not provided, a random seed is used. Determinism is not guaranteed.

Range:  `-9223372036854776000 ≤ seed < 18446744073709552000`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-logprobs)

### `logprobs`_boolean_

Whether to return log probabilities of the output tokens or not.If true, returns the log probabilities of each output token returned in the `content` of `message`.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-stream_options)

### `stream_options`_object_

streaming options

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-reasoning_effort)

### `reasoning_effort`_string_

Constrains effort on reasoning for reasoning models. Currently supported values are none, low, medium, and high. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Setting to none disables reasoning entirely if the model supports.

Allowed values:  `low``medium``high``none`

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-reasoning)

### `reasoning`_object_

Reasoning configuration.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-prompt_cache_key)

### `prompt_cache_key`_string_

A key to identify prompt cache for reuse across requests. If provided, the prompt will be cached and can be reused in subsequent requests with the same key.

[](https://deepinfra.com/PaddlePaddle/PaddleOCR-VL-0.9B/api#input-chat_template_kwargs)

### `chat_template_kwargs`_object_

Chat template kwargs.

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```bash
{
    "definitions": {
        "ChatCompletionAssistantMessage": {
            "properties": {
                "cache_control": {
                    "additionalProperties": true,
                    "description": "Cache control for prompt caching",
                    "title": "Cache Control",
                    "type": "object"
                },
                "role": {
                    "const": "assistant",
                    "default": "assistant",
                    "description": "the role of the author of this message",
                    "title": "Role",
                    "type": "string"
                },
                "content": {
                    "anyOf": [
                        {
                            "type": "string"
                        },
                        {
                            "items": {
                                "$ref": "#/definitions/ChatCompletionContentPartText"
                            },
                            "type": "array"
                        }
                    ],
                    "description": "the message content",
                    "title": "Content"
                },
                "reasoning_content": {
                    "description": "the reasoning content",
                    "title": "Reasoning Content",
                    "type": "string"
                },
                "name": {
                    "title": "Name",
                    "type": "string"
                },
                "tool_calls": {
                    "description": "the tool calls generated by the mode",
                    "items": {
                        "$ref": "#/definitions/ChatCompletionMessageToolCall"
                    },
                    "title": "Tool Calls",
                    "type": "array"
                }
            },
            "title": "ChatCompletionAssistantMessage",
            "type": "object"
        },
        "ChatCompletionContentPartText": {
            "properties": {
                "type": {
                    "const": "text",
                    "title": "Type",
                    "type": "string"
                },
                "text": {
                    "title": "Text",
                    "type": "string"
                }
            },
            "required": [
                "type",
                "text"
            ],
            "title": "ChatCompletionContentPartText",
            "type": "object"
        },
        "ChatCompletionMessageToolCall": {
            "properties": {
                "id": {
                    "description": "the id of the tool call",
                    "title": "Id",
                    "type": "string"
                },
                "type": {
                    "description": "the type of the tool call. only function is supported currently",
                    "title": "Type",
                    "type": "string"
                },
                "function": {
                    "$ref": "#/definitions/Function",
                    "description": "the function that the model called"
                }
            },
            "required": [
                "id",
                "type",
                "function"
            ],
            "title": "ChatCompletionMessageToolCall",
            "type": "object"
        },
        "FinishReason": {
            "enum": [
                "stop",
                "length",
                "tool_calls",
                "content_filter",
                "malformed_function_call"
            ],
            "title": "FinishReason",
            "type": "string"
        },
        "Function": {
            "properties": {
                "name": {
                    "description": "the name of the function to call",
                    "title": "Name",
                    "type": "string"
                },
                "arguments": {
                    "description": "the function arguments, generated by the model in JSON format. the model does not always generate valid JSON, and may hallucinate parameters not defined by your function schema",
                    "title": "Arguments",
                    "type": "string"
                }
            },
            "required": [
                "name",
                "arguments"
            ],
            "title": "Function",
            "type": "object"
        },
        "OpenAIChatCompletionChoice": {
            "properties": {
                "index": {
                    "description": "index of the choice in th list of choices",
                    "title": "Index",
                    "type": "integer"
                },
                "message": {
                    "$ref": "#/definitions/ChatCompletionAssistantMessage",
                    "description": "a chat completion message generated by the model"
                },
                "finish_reason": {
                    "$ref": "#/definitions/FinishReason",
                    "description": "the reason the model stopped generating tokens. stop if the model hit a natural stop point or a provided stop sequence, length if the maximum number of tokens specified in the request was reached, tool_calls if the model called a tool."
                },
                "logprobs": {
                    "$ref": "#/definitions/OpenAIChoiceLogProbs",
                    "description": "Log probability information for the choice."
                }
            },
            "required": [
                "index",
                "message"
            ],
            "title": "OpenAIChatCompletionChoice",
            "type": "object"
        },
        "OpenAIChatCompletionTokenLogprob": {
            "properties": {
                "token": {
                    "description": "The token.",
                    "title": "Token",
                    "type": "string"
                },
                "bytes": {
                    "description": "A list of integers representing the UTF-8 bytes representation of the token.",
                    "items": {
                        "type": "integer"
                    },
                    "title": "Bytes",
                    "type": "array"
                },
                "logprob": {
                    "description": "the log probability of the token",
                    "title": "Logprob",
                    "type": "number"
                }
            },
            "required": [
                "token",
                "logprob"
            ],
            "title": "OpenAIChatCompletionTokenLogprob",
            "type": "object"
        },
        "OpenAIChoiceLogProbs": {
            "properties": {
                "content": {
                    "description": "A list of message content tokens with log probability information.",
                    "items": {
                        "$ref": "#/definitions/OpenAIChatCompletionTokenLogprob"
                    },
                    "title": "Content",
                    "type": "array"
                }
            },
            "title": "OpenAIChoiceLogProbs",
            "type": "object"
        },
        "PromptTokensDetails": {
            "properties": {
                "cached_tokens": {
                    "description": "number of input tokens read from cache",
                    "title": "Cached Tokens",
                    "type": "integer"
                },
                "cache_write_tokens": {
                    "description": "number of input tokens used to create cache entry",
                    "title": "Cache Write Tokens",
                    "type": "integer"
                }
            },
            "title": "PromptTokensDetails",
            "type": "object"
        },
        "UsageInfo": {
            "additionalProperties": true,
            "properties": {
                "prompt_tokens": {
                    "default": 0,
                    "description": "number of tokens in the prompt",
                    "title": "Prompt Tokens",
                    "type": "integer"
                },
                "total_tokens": {
                    "default": 0,
                    "description": "total number of tokens in the completion (prompt + completion)",
                    "title": "Total Tokens",
                    "type": "integer"
                },
                "completion_tokens": {
                    "default": 0,
                    "description": "number of tokens generated in the completion",
                    "title": "Completion Tokens",
                    "type": "integer"
                },
                "estimated_cost": {
                    "description": "estimated cost of the completion in USD",
                    "title": "Estimated Cost",
                    "type": "number"
                },
                "prompt_tokens_details": {
                    "$ref": "#/definitions/PromptTokensDetails",
                    "description": "breakdown of prompt tokens usage"
                }
            },
            "title": "UsageInfo",
            "type": "object"
        }
    },
    "required": [
        "model",
        "choices",
        "usage"
    ],
    "title": "OpenAIChatCompletionOut",
    "type": "object",
    "properties": {
        "id": {
            "description": "a unique identifier for the completion",
            "title": "Id",
            "type": "string"
        },
        "object": {
            "default": "chat.completion",
            "description": "the object type, which is always chat.completion",
            "title": "Object",
            "type": "string"
        },
        "created": {
            "description": "unix timestamp of the completion",
            "title": "Created",
            "type": "integer"
        },
        "model": {
            "description": "model name",
            "title": "Model",
            "type": "string",
            "example": "meta-llama/Llama-2-70b-chat-hf"
        },
        "choices": {
            "description": "a list of chat completion choices, can be more than one",
            "items": {
                "$ref": "#/definitions/OpenAIChatCompletionChoice"
            },
            "title": "Choices",
            "type": "array"
        },
        "usage": {
            "$ref": "#/definitions/UsageInfo",
            "description": "usage data for the completion request",
            "type": "object",
            "title": "UsageInfo"
        }
    }
}
```
1.  [](https://deepinfra.com/models)
    
    Models
    
2.  [](https://deepinfra.com/models?type=text-generation)
    
    Text Generation
    

![google logo](https://deepinfra.com/_next/static/media/google.09551b71.svg)

google/

# gemini-2.5-pro

$1.25

in

$10.00

out

/ 1M tokens

Gemini 2.5 Pro is Google's the most advanced thinking model, designed to tackle increasingly complex problems. Gemini 2.5 Pro leads common benchmarks by meaningful margins and showcases strong reasoning and code capabilities. Gemini 2.5 models are thinking models, capable of reasoning through their thoughts before responding, resulting in enhanced performance and improved accuracy. The Gemini 2.5 Pro model is now available on DeepInfra.

Partner

Public

1,000,000

JSON

Function

Multimodal

![google/gemini-2.5-pro cover image](https://shared.deepinfra.com/models/google/gemini-2.5-pro/cover_image.66dd07a014b824c2e8527348ccd5dd5d023997e1c9c5550414f2503bcb451a3b.webp)

[demo](https://deepinfra.com/google/gemini-2.5-pro)api[versions](https://deepinfra.com/google/gemini-2.5-pro/versions)

### OpenAI-compatible HTTP API

You can POST to our OpenAI Chat Completions compatible endpoint.

Passing a url to an image is the easiest way to perform OCR.

```bash
curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d '{
      "model": "google/gemini-2.5-pro",
      "max_tokens": 4092,
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "image_url",
              "image_url": {
                "url": "https://url.com/to/shakespeare.png"
              }
            }
          ]
        }
      ]
    }'

```

Another options is to read the image from a file

```bash

BASE64_IMAGE=$(base64 -w 0 shakespeare.png)

curl "https://api.deepinfra.com/v1/openai/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DEEPINFRA_TOKEN" \
  -d @- <<EOF
{
  "model": "google/gemini-2.5-pro",
  "max_tokens": 4092,
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "image_url",
          "image_url": {
            "url": "data:image/png;base64,$BASE64_IMAGE"
          }
        }
      ]
    }
  ]
}
EOF


```

## Input fields

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-model)

### `model`_string_

model name

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-messages)

### `messages`_array_

conversation messages: (user,assistant,tool)*,user including one system message anywhere

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-stream)

### `stream`_boolean_

whether to stream the output via SSE or return the full response

Default value:  `false`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-temperature)

### `temperature`_number_

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic

Default value:  `1`

Range:  `0 ≤ temperature ≤ 2`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-top_p)

### `top_p`_number_

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

Default value:  `1`

Range:  `0 < top_p ≤ 1`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-min_p)

### `min_p`_number_

Float that represents the minimum probability for a token to be considered, relative to the probability of the most likely token. Must be in [0, 1]. Set to 0 to disable this.

Default value:  `0`

Range:  `0 ≤ min_p ≤ 1`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-top_k)

### `top_k`_integer_

Sample from the best k (number of) tokens. 0 means off

Default value:  `0`

Range:  `0 ≤ top_k < 1000`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-max_tokens)

### `max_tokens`_integer_

The maximum number of tokens to generate in the chat completion. The total length of input tokens and generated tokens is limited by the model's context length. If explicitly set to None it will be the model's max context length minus input length or 16384, whichever is smaller.

Range:  `0 ≤ max_tokens ≤ 1000000`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-stop)

### `stop`_string_

up to 16 sequences where the API will stop generating further tokens

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-n)

### `n`_integer_

number of sequences to return

Default value:  `1`

Range:  `1 ≤ n ≤ 4`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-presence_penalty)

### `presence_penalty`_number_

Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ presence_penalty ≤ 2`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-frequency_penalty)

### `frequency_penalty`_number_

Positive values penalize new tokens based on how many times they appear in the text so far, increasing the model's likelihood to talk about new topics.

Default value:  `0`

Range:  `-2 ≤ frequency_penalty ≤ 2`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-tools)

### `tools`_array_

A list of tools the model may call. Currently, only functions are supported as a tool.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-tool_choice)

### `tool_choice`_string_

Controls which (if any) function is called by the model. none means the model will not call a function and instead generates a message. auto means the model can pick between generating a message or calling a function. required means the model must call a function. defined tool means the model must call that specific tool. none is the default when no functions are present. auto is the default if functions are present.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-response_format)

### `response_format`_any_

The format of the response. Currently, only json is supported.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-repetition_penalty)

### `repetition_penalty`_number_

Alternative penalty for repetition, but multiplicative instead of additive (> 1 penalize, < 1 encourage)

Default value:  `1`

Range:  `0.01 ≤ repetition_penalty ≤ 5`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-user)

### `user`_string_

A unique identifier representing your end-user, which can help monitor and detect abuse. Avoid sending us any identifying information. We recommend hashing user identifiers.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-seed)

### `seed`_integer_

Seed for random number generator. If not provided, a random seed is used. Determinism is not guaranteed.

Range:  `-9223372036854776000 ≤ seed < 18446744073709552000`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-logprobs)

### `logprobs`_boolean_

Whether to return log probabilities of the output tokens or not.If true, returns the log probabilities of each output token returned in the `content` of `message`.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-stream_options)

### `stream_options`_object_

streaming options

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-reasoning_effort)

### `reasoning_effort`_string_

Constrains effort on reasoning for reasoning models. Currently supported values are none, low, medium, and high. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Setting to none disables reasoning entirely if the model supports.

Allowed values:  `low``medium``high``none`

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-reasoning)

### `reasoning`_object_

Reasoning configuration.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-prompt_cache_key)

### `prompt_cache_key`_string_

A key to identify prompt cache for reuse across requests. If provided, the prompt will be cached and can be reused in subsequent requests with the same key.

[](https://deepinfra.com/google/gemini-2.5-pro/api#input-chat_template_kwargs)

### `chat_template_kwargs`_object_

Chat template kwargs.

## Input Schema

## Output Schema

This is the detailed description of the output parameters in JSON Schema format

```bash
{
    "definitions": {
        "ChatCompletionAssistantMessage": {
            "properties": {
                "cache_control": {
                    "additionalProperties": true,
                    "description": "Cache control for prompt caching",
                    "title": "Cache Control",
                    "type": "object"
                },
                "role": {
                    "const": "assistant",
                    "default": "assistant",
                    "description": "the role of the author of this message",
                    "title": "Role",
                    "type": "string"
                },
                "content": {
                    "anyOf": [
                        {
                            "type": "string"
                        },
                        {
                            "items": {
                                "$ref": "#/definitions/ChatCompletionContentPartText"
                            },
                            "type": "array"
                        }
                    ],
                    "description": "the message content",
                    "title": "Content"
                },
                "reasoning_content": {
                    "description": "the reasoning content",
                    "title": "Reasoning Content",
                    "type": "string"
                },
                "name": {
                    "title": "Name",
                    "type": "string"
                },
                "tool_calls": {
                    "description": "the tool calls generated by the mode",
                    "items": {
                        "$ref": "#/definitions/ChatCompletionMessageToolCall"
                    },
                    "title": "Tool Calls",
                    "type": "array"
                }
            },
            "title": "ChatCompletionAssistantMessage",
            "type": "object"
        },
        "ChatCompletionContentPartText": {
            "properties": {
                "type": {
                    "const": "text",
                    "title": "Type",
                    "type": "string"
                },
                "text": {
                    "title": "Text",
                    "type": "string"
                }
            },
            "required": [
                "type",
                "text"
            ],
            "title": "ChatCompletionContentPartText",
            "type": "object"
        },
        "ChatCompletionMessageToolCall": {
            "properties": {
                "id": {
                    "description": "the id of the tool call",
                    "title": "Id",
                    "type": "string"
                },
                "type": {
                    "description": "the type of the tool call. only function is supported currently",
                    "title": "Type",
                    "type": "string"
                },
                "function": {
                    "$ref": "#/definitions/Function",
                    "description": "the function that the model called"
                }
            },
            "required": [
                "id",
                "type",
                "function"
            ],
            "title": "ChatCompletionMessageToolCall",
            "type": "object"
        },
        "FinishReason": {
            "enum": [
                "stop",
                "length",
                "tool_calls",
                "content_filter",
                "malformed_function_call"
            ],
            "title": "FinishReason",
            "type": "string"
        },
        "Function": {
            "properties": {
                "name": {
                    "description": "the name of the function to call",
                    "title": "Name",
                    "type": "string"
                },
                "arguments": {
                    "description": "the function arguments, generated by the model in JSON format. the model does not always generate valid JSON, and may hallucinate parameters not defined by your function schema",
                    "title": "Arguments",
                    "type": "string"
                }
            },
            "required": [
                "name",
                "arguments"
            ],
            "title": "Function",
            "type": "object"
        },
        "OpenAIChatCompletionChoice": {
            "properties": {
                "index": {
                    "description": "index of the choice in th list of choices",
                    "title": "Index",
                    "type": "integer"
                },
                "message": {
                    "$ref": "#/definitions/ChatCompletionAssistantMessage",
                    "description": "a chat completion message generated by the model"
                },
                "finish_reason": {
                    "$ref": "#/definitions/FinishReason",
                    "description": "the reason the model stopped generating tokens. stop if the model hit a natural stop point or a provided stop sequence, length if the maximum number of tokens specified in the request was reached, tool_calls if the model called a tool."
                },
                "logprobs": {
                    "$ref": "#/definitions/OpenAIChoiceLogProbs",
                    "description": "Log probability information for the choice."
                }
            },
            "required": [
                "index",
                "message"
            ],
            "title": "OpenAIChatCompletionChoice",
            "type": "object"
        },
        "OpenAIChatCompletionTokenLogprob": {
            "properties": {
                "token": {
                    "description": "The token.",
                    "title": "Token",
                    "type": "string"
                },
                "bytes": {
                    "description": "A list of integers representing the UTF-8 bytes representation of the token.",
                    "items": {
                        "type": "integer"
                    },
                    "title": "Bytes",
                    "type": "array"
                },
                "logprob": {
                    "description": "the log probability of the token",
                    "title": "Logprob",
                    "type": "number"
                }
            },
            "required": [
                "token",
                "logprob"
            ],
            "title": "OpenAIChatCompletionTokenLogprob",
            "type": "object"
        },
        "OpenAIChoiceLogProbs": {
            "properties": {
                "content": {
                    "description": "A list of message content tokens with log probability information.",
                    "items": {
                        "$ref": "#/definitions/OpenAIChatCompletionTokenLogprob"
                    },
                    "title": "Content",
                    "type": "array"
                }
            },
            "title": "OpenAIChoiceLogProbs",
            "type": "object"
        },
        "PromptTokensDetails": {
            "properties": {
                "cached_tokens": {
                    "description": "number of input tokens read from cache",
                    "title": "Cached Tokens",
                    "type": "integer"
                },
                "cache_write_tokens": {
                    "description": "number of input tokens used to create cache entry",
                    "title": "Cache Write Tokens",
                    "type": "integer"
                }
            },
            "title": "PromptTokensDetails",
            "type": "object"
        },
        "UsageInfo": {
            "additionalProperties": true,
            "properties": {
                "prompt_tokens": {
                    "default": 0,
                    "description": "number of tokens in the prompt",
                    "title": "Prompt Tokens",
                    "type": "integer"
                },
                "total_tokens": {
                    "default": 0,
                    "description": "total number of tokens in the completion (prompt + completion)",
                    "title": "Total Tokens",
                    "type": "integer"
                },
                "completion_tokens": {
                    "default": 0,
                    "description": "number of tokens generated in the completion",
                    "title": "Completion Tokens",
                    "type": "integer"
                },
                "estimated_cost": {
                    "description": "estimated cost of the completion in USD",
                    "title": "Estimated Cost",
                    "type": "number"
                },
                "prompt_tokens_details": {
                    "$ref": "#/definitions/PromptTokensDetails",
                    "description": "breakdown of prompt tokens usage"
                }
            },
            "title": "UsageInfo",
            "type": "object"
        }
    },
    "required": [
        "model",
        "choices",
        "usage"
    ],
    "title": "OpenAIChatCompletionOut",
    "type": "object",
    "properties": {
        "id": {
            "description": "a unique identifier for the completion",
            "title": "Id",
            "type": "string"
        },
        "object": {
            "default": "chat.completion",
            "description": "the object type, which is always chat.completion",
            "title": "Object",
            "type": "string"
        },
        "created": {
            "description": "unix timestamp of the completion",
            "title": "Created",
            "type": "integer"
        },
        "model": {
            "description": "model name",
            "title": "Model",
            "type": "string",
            "example": "meta-llama/Llama-2-70b-chat-hf"
        },
        "choices": {
            "description": "a list of chat completion choices, can be more than one",
            "items": {
                "$ref": "#/definitions/OpenAIChatCompletionChoice"
            },
            "title": "Choices",
            "type": "array"
        },
        "usage": {
            "$ref": "#/definitions/UsageInfo",
            "description": "usage data for the completion request",
            "type": "object",
            "title": "UsageInfo"
        }
    }
}
```
