import { useState } from "react";
import { transcribeAudio } from "../services/speechService";

export default function AudioRecorder() {
  const [recorder, setRecorder] = useState(null);
  const [chunks, setChunks] = useState([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (e) => {
      setChunks((prev) => [...prev, e.data]);
    };

    mediaRecorder.start();
    setRecorder(mediaRecorder);
  };

  const stopRecording = async () => {
    recorder.stop();

    recorder.onstop = async () => {
      const blob = new Blob(chunks, { type: "audio/webm" });

      console.log("Blob size:", blob.size); // yahan > 0 hona chahiye

      const text = await transcribeAudio(blob);
      console.log("Transcription:", text);
    };
  };

  return (
    <>
      <button onClick={startRecording}>Start</button>
      <button onClick={stopRecording}>Stop</button>
    </>
  );
}
