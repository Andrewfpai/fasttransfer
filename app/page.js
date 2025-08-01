'use client';

import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import Image from 'next/image'

let socket;

export default function LiveTextTransfer() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([]);
  const [inputImage, setInputImage] = useState(null);

  const messagesEndRef = useRef(null);

  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);

    setTimeout(() => {
      setCopiedIndex(null);
    }, 3000);
  };

  const downloadImage = (dataUrl) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'downloaded-image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  
useEffect(() => {
  socket = io('http://localhost:3001');

  socket.on('receive-text', (text) => {
    setMessages(prev => [...prev, { from: 'other', type: 'text', content: text }]);
  });

  socket.on('receive-image', (imageData) => {
    setMessages(prev => [...prev, { from: 'other', type: 'image', content: imageData }]);
  });

  return () => socket.disconnect();
}, []);


  const sendText = () => {
  if (!inputText.trim()) return;
  setMessages(prev => [...prev, { from: 'me', type: 'text', content: inputText }]);
  socket.emit('send-text', inputText);
  setInputText('');
};

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setMessages(prev => [...prev, { from: 'me', type: 'image', content: base64 }]);
      socket.emit('send-image', base64);
    };
    reader.readAsDataURL(file);
  };


  useEffect(() => {
    // Scroll to bottom when messages update
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="bg-black" >
      <div className="flex flex-col max-w-[90%] mx-auto px-8 py-8 gap-5">
        <h2 className="text-center text-2xl font-bold">LIVE TEXT TRANSFER</h2>
        
        <div className="flex flex-row gap-2 mb-4">
  <div className="flex flex-row gap-5 p-1 md:p-2 md:pl-3 pl-2 border-2 border-gray-300 rounded-lg flex-1 min-w-0">
    <input
      className="flex-1 min-w-0 border-none outline-none bg-transparent text-gray-200 placeholder-gray-400"
      type="text"
      value={inputText}
      onChange={e => setInputText(e.target.value)}
      onKeyDown={e => e.key === 'Enter' && sendText()}
      placeholder="Type text or paste link"
    />
    <input
      type="file"
      accept="image/*"
      onChange={handleImageUpload}
      className="hidden"
      id="uploadImage"
    />
    <label htmlFor="uploadImage" className="cursor-pointer max-w-[1.25rem]">
      ⬆️
    </label>
  </div>

  <button
    onClick={sendText}
    className="px-2 rounded-lg cursor-pointer bg-gray-200 text-stone-950 font-bold hover:outline-2 hover:bg-transparent hover:text-gray-200 hover:border-gray-400 transition-all duration-400 ease-in-out"
  >
    ➡️
  </button>
</div>


        

        
        <div className="flex flex-col gap-4">
          {messages.map((msg, idx) => (
            <div className="rounded-xl pl-4 py-2 pr-4 bg-gray-200/20" key={idx}>
              <div className="flex flex-row justify-between items-center gap-[5%]">
                {msg.type === 'text' ? (
                  <>
                    <span className="break-all">{msg.content}</span>
                    <span
                      className="text-2xl cursor-pointer hover:scale-110 transition"
                      onClick={() => handleCopy(msg.content, idx)}
                    >
                      {copiedIndex === idx ? '✅' : '📋'}
                    </span>
                  </>
                ) : (
                  <div className='flex flex-row justify-between items-center w-full gap-2'>
                    <div className="relative w-full max-w-xs h-auto aspect-[4/3] rounded-md overflow-hidden cursor-pointer">
                      <Image
                        src={msg.content}
                        alt="sent"
                        fill
                        style={{ objectFit: 'contain' }}
                        onClick={() => downloadImage(msg.content)}
                      />
                    </div>

                    <span className="text-sm sm:mr-2 cursor-pointer scale-120 hover:scale-130 transition" onClick={() => downloadImage(msg.content)}>⬇️</span>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        </div>
    </div>
  );
}
