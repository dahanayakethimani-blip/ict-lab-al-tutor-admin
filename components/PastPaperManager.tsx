
import React, { useState } from 'react';
import { MOCK_PAST_PAPERS } from '../constants';
import { PastPaper, Question } from '../types';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, BookOpen, Layers, PenTool, Trash2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const PastPaperManager: React.FC = () => {
  const [papers, setPapers] = useState<PastPaper[]>(MOCK_PAST_PAPERS);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState<PastPaper | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file.');
      return;
    }

    setIsUploading(true);

    try {
      // 1. Convert file to Base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
      });

      // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
      const base64Content = base64Data.split(',')[1];

      // 2. Initialize Gemini
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

      const prompt = `
        You are an expert ICT examiner. Analyze the attached PDF exam paper.
        Extract the questions and categorize them into three groups: 'mcq' (Multiple Choice), 'structured' (Structured/Short Answer), and 'essay' (Long Answer).
        
        For MCQs, extract the 'number', 'text', and 'options' (as an array of strings).
        For Structured and Essay, extract 'number', 'text', and 'marks' (if visible, otherwise estimate or put 0).
        
        Return the result as a raw JSON object with this structure:
        {
          "mcq": [{ "id": "m1", "number": "1", "text": "Question...", "type": "MCQ", "options": ["A", "B"] }],
          "structured": [{ "id": "s1", "number": "1", "text": "Question...", "type": "Structured", "marks": 10 }],
          "essay": [{ "id": "e1", "number": "1", "text": "Question...", "type": "Essay", "marks": 20 }]
        }
      `;

      // 3. Call Gemini API
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash', // Using 2.5 Flash for multimodal PDF processing
        contents: [
            {
                role: 'user',
                parts: [
                    { inlineData: { mimeType: 'application/pdf', data: base64Content } },
                    { text: prompt }
                ]
            }
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      // 4. Parse Response
      const text = response.text;
      if (text) {
        const result = JSON.parse(text);
        
        const newPaper: PastPaper = {
          id: `PP${Date.now()}`,
          title: file.name.replace('.pdf', ''),
          year: new Date().getFullYear().toString(),
          status: 'Processed',
          questions: {
            mcq: result.mcq || [],
            structured: result.structured || [],
            essay: result.essay || []
          }
        };

        setPapers(prev => [newPaper, ...prev]);
        setSelectedPaper(newPaper);
      }
    } catch (error) {
      console.error("Error processing PDF:", error);
      alert("Failed to process the PDF. Ensure your API Key is valid and the model supports this file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePaper = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this past paper? This action cannot be undone.')) {
      setPapers(prev => prev.filter(p => p.id !== id));
      if (selectedPaper?.id === id) {
        setSelectedPaper(null);
      }
    }
  };

  const handleQuestionChange = (
    section: 'mcq' | 'structured' | 'essay',
    index: number,
    field: keyof Question,
    value: any,
    optionIndex?: number
  ) => {
    if (!selectedPaper) return;

    const updatedPaper = { ...selectedPaper };
    // Create deep copy of the array we are modifying
    const sectionQuestions = updatedPaper.questions[section].map(q => ({
        ...q,
        options: q.options ? [...q.options] : undefined
    }));
    
    if (field === 'options' && typeof optionIndex === 'number' && sectionQuestions[index].options) {
        sectionQuestions[index].options![optionIndex] = value;
    } else {
        (sectionQuestions[index] as any)[field] = value;
    }

    updatedPaper.questions[section] = sectionQuestions;

    setSelectedPaper(updatedPaper);
    setPapers(prev => prev.map(p => p.id === updatedPaper.id ? updatedPaper : p));
  };

  const handleTitleChange = (newTitle: string) => {
    if (!selectedPaper) return;
    const updatedPaper = { ...selectedPaper, title: newTitle };
    setSelectedPaper(updatedPaper);
    setPapers(prev => prev.map(p => p.id === updatedPaper.id ? updatedPaper : p));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">Past Paper Manager</h2>
            <p className="text-gray-500 text-sm">Upload PDF exams to automatically generate quizzes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload & List Section */}
        <div className="space-y-6">
            {/* Upload Area */}
            <div 
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                    dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                {isUploading ? (
                    <div className="flex flex-col items-center">
                        <Loader2 className="animate-spin text-blue-600 mb-4" size={32} />
                        <p className="text-gray-600 font-medium">AI is analyzing the paper...</p>
                        <p className="text-xs text-gray-400 mt-2">Extracting MCQs, Structured & Essay questions</p>
                    </div>
                ) : (
                    <>
                        <Upload className="mx-auto text-gray-400 mb-4" size={32} />
                        <p className="text-gray-600 font-medium mb-2">Drag & Drop your PDF here</p>
                        <p className="text-xs text-gray-400 mb-4">or</p>
                        <label className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
                            Browse Files
                            <input type="file" className="hidden" accept=".pdf" onChange={handleChange} />
                        </label>
                    </>
                )}
            </div>

            {/* Paper List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 font-semibold text-gray-700">Uploaded Papers</div>
                <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                    {papers.map(paper => (
                        <div 
                            key={paper.id}
                            onClick={() => setSelectedPaper(paper)}
                            className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors flex items-center justify-between group ${
                                selectedPaper?.id === paper.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-3 flex-1 min-w-0">
                                <FileText size={20} className={paper.status === 'Processed' ? 'text-green-500' : 'text-gray-400'} />
                                <div className="truncate">
                                    <div className="font-medium text-gray-800 truncate">{paper.title}</div>
                                    <div className="text-xs text-gray-500">{paper.year} • {paper.questions.mcq.length + paper.questions.structured.length + paper.questions.essay.length} Questions</div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2 pl-2">
                                {paper.status === 'Processed' ? <CheckCircle size={16} className="text-green-500" /> : <AlertCircle size={16} className="text-red-500" />}
                                <button
                                    onClick={(e) => handleDeletePaper(e, paper.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-md hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                    title="Delete Paper"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Details Section */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 h-[calc(100vh-200px)] flex flex-col">
            {selectedPaper ? (
                <>
                    <div className="p-6 border-b border-gray-100">
                        <input 
                            className="text-xl font-bold text-gray-800 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full transition-all"
                            value={selectedPaper.title}
                            onChange={(e) => handleTitleChange(e.target.value)}
                        />
                        <div className="flex space-x-4 mt-4">
                            <Badge icon={BookOpen} label={`${selectedPaper.questions.mcq.length} MCQs`} color="bg-blue-100 text-blue-800" />
                            <Badge icon={Layers} label={`${selectedPaper.questions.structured.length} Structured`} color="bg-purple-100 text-purple-800" />
                            <Badge icon={PenTool} label={`${selectedPaper.questions.essay.length} Essays`} color="bg-orange-100 text-orange-800" />
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-8">
                        {/* MCQs */}
                        {selectedPaper.questions.mcq.length > 0 && (
                            <section>
                                <h4 className="font-bold text-gray-700 mb-4 flex items-center">
                                    <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2">1</span>
                                    Multiple Choice Questions
                                </h4>
                                <div className="space-y-4">
                                    {selectedPaper.questions.mcq.map((q, idx) => (
                                        <div key={q.id || idx} className="bg-gray-50 p-4 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                                            <div className="flex gap-3 mb-2">
                                                <input
                                                    className="w-12 font-bold bg-white border border-gray-200 rounded px-2 py-1 text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                                    value={q.number}
                                                    onChange={(e) => handleQuestionChange('mcq', idx, 'number', e.target.value)}
                                                />
                                                <textarea
                                                    className="flex-1 bg-white border border-gray-200 rounded px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-y min-h-[3rem]"
                                                    value={q.text}
                                                    onChange={(e) => handleQuestionChange('mcq', idx, 'text', e.target.value)}
                                                />
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4">
                                                {q.options?.map((opt, i) => (
                                                    <div key={i} className="flex items-center gap-2">
                                                        <span className="w-6 h-6 rounded-full border border-gray-300 flex-shrink-0 flex items-center justify-center text-xs text-gray-500 bg-white">
                                                            {String.fromCharCode(65 + i)}
                                                        </span>
                                                        <input
                                                            className="w-full text-sm bg-white border border-gray-200 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                                            value={opt}
                                                            onChange={(e) => handleQuestionChange('mcq', idx, 'options', e.target.value, i)}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Structured */}
                        {selectedPaper.questions.structured.length > 0 && (
                            <section>
                                <h4 className="font-bold text-gray-700 mb-4 flex items-center">
                                    <span className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mr-2">2</span>
                                    Structured Questions
                                </h4>
                                <div className="space-y-4">
                                    {selectedPaper.questions.structured.map((q, idx) => (
                                        <div key={q.id || idx} className="bg-gray-50 p-4 rounded-lg border border-gray-100 hover:border-purple-200 transition-colors">
                                            <div className="flex gap-3 mb-2">
                                                <input
                                                    className="w-12 font-bold bg-white border border-gray-200 rounded px-2 py-1 text-center focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                                                    value={q.number}
                                                    onChange={(e) => handleQuestionChange('structured', idx, 'number', e.target.value)}
                                                />
                                                <textarea
                                                    className="flex-1 bg-white border border-gray-200 rounded px-3 py-1 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none resize-y min-h-[3rem]"
                                                    value={q.text}
                                                    onChange={(e) => handleQuestionChange('structured', idx, 'text', e.target.value)}
                                                />
                                                <div className="flex flex-col items-center">
                                                    <input 
                                                        type="number" 
                                                        className="w-16 font-semibold text-center bg-white border border-gray-200 rounded px-2 py-1 focus:ring-2 focus:ring-purple-500 outline-none"
                                                        value={q.marks}
                                                        onChange={(e) => handleQuestionChange('structured', idx, 'marks', parseInt(e.target.value) || 0)}
                                                    />
                                                    <span className="text-[10px] text-gray-500 mt-1">Marks</span>
                                                </div>
                                            </div>
                                            <div className="mt-3 h-20 border-2 border-dashed border-gray-200 rounded bg-white w-full"></div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                         {/* Essay */}
                         {selectedPaper.questions.essay.length > 0 && (
                            <section>
                                <h4 className="font-bold text-gray-700 mb-4 flex items-center">
                                    <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mr-2">3</span>
                                    Essay Questions
                                </h4>
                                <div className="space-y-4">
                                    {selectedPaper.questions.essay.map((q, idx) => (
                                        <div key={q.id || idx} className="bg-gray-50 p-4 rounded-lg border border-gray-100 hover:border-orange-200 transition-colors">
                                            <div className="flex gap-3 mb-2">
                                                <input
                                                    className="w-12 font-bold bg-white border border-gray-200 rounded px-2 py-1 text-center focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
                                                    value={q.number}
                                                    onChange={(e) => handleQuestionChange('essay', idx, 'number', e.target.value)}
                                                />
                                                <textarea
                                                    className="flex-1 bg-white border border-gray-200 rounded px-3 py-1 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none resize-y min-h-[4rem]"
                                                    value={q.text}
                                                    onChange={(e) => handleQuestionChange('essay', idx, 'text', e.target.value)}
                                                />
                                                <div className="flex flex-col items-center">
                                                    <input 
                                                        type="number" 
                                                        className="w-16 font-semibold text-center bg-white border border-gray-200 rounded px-2 py-1 focus:ring-2 focus:ring-orange-500 outline-none"
                                                        value={q.marks}
                                                        onChange={(e) => handleQuestionChange('essay', idx, 'marks', parseInt(e.target.value) || 0)}
                                                    />
                                                    <span className="text-[10px] text-gray-500 mt-1">Marks</span>
                                                </div>
                                            </div>
                                            <div className="mt-3 h-32 border-2 border-dashed border-gray-200 rounded bg-white w-full"></div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                    <FileText size={64} className="mb-4 opacity-20" />
                    <p>Select a paper to view extracted questions</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const Badge = ({ icon: Icon, label, color }: any) => (
  <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium ${color}`}>
    <Icon size={16} />
    <span>{label}</span>
  </div>
);

export default PastPaperManager;
