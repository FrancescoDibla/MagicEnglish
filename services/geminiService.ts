
import { GoogleGenAI, Type } from "@google/genai";
import { LessonContent } from "../types";

const API_KEY = process.env.API_KEY || "";

export const generateLessonContent = async (topic: string, grade: number, difficulty: string): Promise<LessonContent> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `Create a fun English lesson for an Italian elementary school child (Grade ${grade}, Level ${difficulty}).
  Topic: ${topic}.
  The lesson must include:
  1. A short, simple story in English (max 4 sentences).
  2. 5 key vocabulary words.
  3. 4 exercises of different types: multiple-choice, fill-blanks, translation (Italian to English), and speaking.
  
  Format the response as JSON. Hints for exercises should be in Italian.
  Speaking exercise "answer" should be the exact sentence to repeat.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          story: { type: Type.STRING },
          vocabulary: { type: Type.ARRAY, items: { type: Type.STRING } },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING, description: "One of: multiple-choice, fill-blanks, translation, speaking" },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.STRING },
                hint: { type: Type.STRING }
              },
              required: ["id", "type", "question", "answer"]
            }
          }
        },
        required: ["story", "vocabulary", "exercises"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const translateText = async (text: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const prompt = `Translate the following English text to perfect, natural Italian suitable for a primary school child: "${text}". Return ONLY the translated text.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });
  return response.text || "Errore nella traduzione";
};

export const speakText = async (text: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    // Usiamo una configurazione ultra-pulita per il modello TTS
    // Forziamo 'AUDIO' come stringa letterale per evitare ambiguità con l'enum
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: { 
        parts: [{ text: `Say clearly for a child: ${text}` }] 
      },
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const outputAudioContext = new AudioContextClass({ sampleRate: 24000 });
      
      const bytes = decode(base64Audio);
      const audioBuffer = await decodeAudioData(bytes, outputAudioContext, 24000, 1);
      
      const source = outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputAudioContext.destination);
      source.start();
      
      // Chiudiamo il contesto dopo la riproduzione per liberare risorse
      source.onended = () => {
        setTimeout(() => outputAudioContext.close(), 1000);
      };
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
};

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const checkAnswerWithAI = async (question: string, userAnswer: string, expectedAnswer: string) => {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const prompt = `Context: Elementary English lesson. Question: ${question}. Student: ${userAnswer}. Correct: ${expectedAnswer}. If close enough say "CORRECT", else give a tiny hint in Italian.`;
    const result = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
    return result.text;
};
