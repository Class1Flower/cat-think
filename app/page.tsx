'use client';
import { useState } from 'react';
import { FaCat, FaMicrophone, FaMicrophoneSlash, FaSpinner } from 'react-icons/fa';
import { MdPets } from 'react-icons/md';

export default function WhatTheCatThinks() {
  // 状态管理：用户输入、小猫回答、加载状态、语音输入状态
  const [userInput, setUserInput] = useState('');
  const [catAnswer, setCatAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // ✅ 核心功能1：语音转文字（浏览器原生Web Speech API，免费无限制）
  const startListening = () => {
    if (isListening) {
      window.SpeechRecognition?.stop();
      setIsListening(false);
      return;
    }
    // 判断浏览器是否支持语音识别
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMsg('喵~ 你的浏览器不支持语音输入哦，换个浏览器试试吧');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-CN'; // 中文识别
    recognition.continuous = false;
    recognition.interimResults = false;

    // 语音识别成功，把文字填入输入框
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setUserInput(transcript);
      setErrorMsg('');
    };
    // 结束录音
    recognition.onend = () => setIsListening(false);
    // 识别失败
    recognition.onerror = () => {
      setErrorMsg('喵~ 没听清你说什么，再试一次吧');
      setIsListening(false);
    };

    recognition.start();
    setIsListening(true);
    setErrorMsg('');
  };

  // ✅ 核心功能2：提交问题，调用后端API获取小猫回答
  const askCat = async () => {
    if (!userInput.trim()) {
      setErrorMsg('喵~ 快告诉我你的选择吧，本猫等着帮你决定呢！');
      return;
    }
    setIsLoading(true);
    setCatAnswer('');
    setErrorMsg('');
    try {
      // 调用我们的后端API，安全获取AI回答
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput: userInput.trim() }),
      });
      const data = await res.json();
      if (data.error) {
        setErrorMsg(data.error);
      } else {
        setCatAnswer(data.answer);
      }
    } catch (err) {
      setErrorMsg('喵~ 网络出小差啦，本猫连不上小鱼干服务器了，稍后再试吧');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 flex flex-col items-center justify-start p-4 md:p-8">
      {/* 网站标题 + 猫咪图标 */}
      <div className="text-center mb-8 mt-4">
        <h1 className="text-4xl md:text-5xl font-bold text-orange-600 flex items-center justify-center gap-2">
          <FaCat /> 小猫认为 <MdPets className="text-amber-500" />
          <span className="text-sm text-gray-500 ml-2">(What The Cat Thinks)</span>
        </h1>
        <p className="mt-2 text-gray-600 text-lg">一只智慧小猫帮你轻松做决定 ✨ 减少选择烦恼，治愈又可爱</p>
      </div>

      {/* 输入区域：文本框 + 语音按钮 + 提交按钮 */}
      <div className="w-full max-w-2xl flex flex-col gap-4 mb-6">
        <textarea
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="喵~ 把你的选择告诉我吧，比如：我晚餐该吃披萨、沙拉还是牛肉面？我周末该去逛街、看书还是露营？"
          className="w-full h-32 p-4 rounded-xl border-2 border-orange-200 focus:border-orange-400 focus:outline-none resize-none text-lg shadow-sm"
        />
        <div className="flex gap-3">
          <button
            onClick={startListening}
            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-lg font-medium transition-colors ${
              isListening 
                ? 'bg-red-500 text-white border-red-600' 
                : 'bg-orange-100 text-orange-700 border-orange-200'
            } border-2`}
          >
            {isListening ? <FaMicrophoneSlash /> : <FaMicrophone />}
            {isListening ? '停止录音' : '语音输入'}
          </button>
          <button
            onClick={askCat}
            disabled={isLoading}
            className={`flex-2 py-3 rounded-xl flex items-center justify-center gap-2 text-lg font-bold text-white bg-orange-500 border-2 border-orange-600 hover:bg-orange-600 transition-colors disabled:bg-gray-400 disabled:border-gray-500 disabled:cursor-not-allowed`}
          >
            {isLoading ? <FaSpinner className="animate-spin" /> : <FaCat />}
            {isLoading ? '小猫思考中...' : '小猫，帮帮我！'}
          </button>
        </div>
        {errorMsg && <p className="text-red-500 text-center mt-2">{errorMsg}</p>}
      </div>

      {/* 小猫回答展示区 */}
      <div className="w-full max-w-2xl mt-4">
        {catAnswer && (
          <div className="bg-white rounded-2xl p-6 border-2 border-orange-200 shadow-md">
            <div className="flex items-start gap-3">
              <FaCat className="text-orange-500 text-2xl mt-1" />
              <p className="text-xl text-gray-800 leading-relaxed">{catAnswer}</p>
            </div>
          </div>
        )}
        {!catAnswer && !isLoading && (
          <div className="text-center text-gray-500 mt-8 text-lg">
            喵~ 说出你的选择，本猫会用智慧帮你决定哦 🐾
          </div>
        )}
      </div>
    </div>
  );
}