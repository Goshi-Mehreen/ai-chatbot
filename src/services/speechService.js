

export const startAudioRecording = async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Microphone is not supported.");
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: false,
      autoGainControl: true,
    },
  });

  const recorder = new MediaRecorder(stream);
  const chunks = [];

  recorder.ondataavailable = (event) => {
    console.log("New chunk size:", event.data.size);

    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.start(1000);

  return { recorder, stream, chunks };
};


export const stopAudioRecording = (recording) => {
  return new Promise((resolve, reject) => {
    const { recorder, stream, chunks } = recording;

    recorder.onstop = () => {
      const audioBlob = new Blob(chunks, {
        type: recorder.mimeType || "audio/webm",
      });

      stream.getTracks().forEach((track) => track.stop());

      console.log("Total chunks:", chunks.length);
      console.log("Final audio size:", audioBlob.size);

      resolve(audioBlob);
    };

    recorder.onerror = () => {
      stream.getTracks().forEach((track) => track.stop());
      reject(new Error("Audio recording failed."));
    };

    recorder.stop();
  });
};


export const transcribeAudio = async (audioBlob) => {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("Groq API key is missing.");
  }

  if (!audioBlob || audioBlob.size === 0) {
  throw new Error("Audio record nahi hui. Dobara try karo.");
}

console.log("Audio size:", audioBlob.size);
console.log("Audio type:", audioBlob.type);
  const formData = new FormData();

  formData.append("file", audioBlob, "voice.webm");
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
    throw new Error(data.error?.message || "Transcription failed.");
  }

  console.log("Groq transcription:", data.text);

  return data.text;
};
