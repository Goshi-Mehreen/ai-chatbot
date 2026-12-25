
let mediaRecorder = null;
let mediaStream = null;
let audioChunks = [];

const pickSupportedMimeType = () => {
  const types = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
  ];

  return types.find((type) =>
    MediaRecorder.isTypeSupported(type)
  ) || "";
};

// Start Recording
export const startAudioRecording = async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Microphone is not supported.");
  }

  mediaStream = await navigator.mediaDevices.getUserMedia({
    audio: true,
  });

  audioChunks = [];

  const supportedType = pickSupportedMimeType();

  mediaRecorder = new MediaRecorder(
    mediaStream,
    supportedType ? { mimeType: supportedType } : undefined
  );

 mediaRecorder.ondataavailable = (event) => {
  console.log("Chunk received:", event.data.size);

  if (event.data.size > 0) {
    audioChunks.push(event.data);
  }
};

  // Record complete audio instead of tiny chunks
  mediaRecorder.start();
console.log("Recording started:", mediaRecorder.state);
console.log("Audio MIME:", mediaRecorder.mimeType);
  return mediaRecorder;
};

// Stop Recording
export const stopAudioRecording = async () => {
  return new Promise((resolve, reject) => {
    if (!mediaRecorder || mediaRecorder.state === "inactive") {
      resolve(null);
      return;
    }

    const recorder = mediaRecorder;

    recorder.onstop = () => {
      const blob = new Blob(audioChunks, {
        type: recorder.mimeType || "audio/webm",
      });

      mediaStream?.getTracks().forEach((track) => track.stop());

      audioChunks = [];
      mediaRecorder = null;
      mediaStream = null;

      console.log("Final Audio Size:", blob.size);
      resolve(blob);
    };

    recorder.onerror = (event) => {
      reject(event.error || new Error("Recording failed."));
    };

    recorder.stop();
  });
};

// Remove repeated words
const collapseRepeats = (text = "") => {
  return text
    .replace(/\b(\w+(?:\s+\w+){0,2})\b(?:\s+\1){2,}/gi, "$1")
    .trim();
};

// Convert Audio to Text using Groq
export const transcribeAudio = async (audioBlob) => {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("Groq API key is missing.");
  }

  if (!audioBlob || audioBlob.size < 5000) {
    throw new Error("Recording is too short. Please speak for a few seconds.");
  }

  const ext = audioBlob.type.includes("mp4") ? "mp4" : "webm";

  const formData = new FormData();

  formData.append("file", audioBlob, `voice.${ext}`);
  formData.append("model", "whisper-large-v3-turbo");
  formData.append("response_format", "json");
  formData.append("temperature", "0");

  const response = await fetch(
    "https://api.groq.com/openai/v1/audio/transcriptions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Transcription failed."
    );
  }

  return collapseRepeats(data.text || "");
};
