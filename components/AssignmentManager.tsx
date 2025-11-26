
import React, { useState } from 'react';
import { MOCK_ASSIGNMENTS, SYLLABUS_UNITS } from '../constants';
import { Assignment } from '../types';
import { Plus, Sparkles, Trash2, Edit2, Check, X, Loader2, Filter, Calendar, Book, AlignLeft, Users, Copy } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const AssignmentManager: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>(MOCK_ASSIGNMENTS);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  
  // Filters
  const [filterStatus, setFilterStatus] = useState<'All' | 'Draft' | 'Published' | 'Closed'>('All');
  const [selectedBatch, setSelectedBatch] = useState<string>('2025');
  
  // Manual Creation States
  const [newTitle, setNewTitle] = useState('');
  const [newUnit, setNewUnit] = useState<string>(SYLLABUS_UNITS[0]?.name || '');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newStatus, setNewStatus] = useState<'Draft' | 'Published' | 'Closed'>('Draft');
  // Reusing newDate and newStatus for duplication as well

  // AI Generator States
  const [aiTopic, setAiTopic] = useState('');
  const [aiUnitId, setAiUnitId] = useState<number>(1);
  const [aiDifficulty, setAiDifficulty] = useState('Medium');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<{title: string, content: string} | null>(null);

  // State for Duplication
  const [assignmentToDuplicate, setAssignmentToDuplicate] = useState<Assignment | null>(null);
  const [targetBatch, setTargetBatch] = useState<string>('2026');

  // Filter Logic: Must match Status AND currently selected Batch Year
  const filteredAssignments = assignments.filter(assignment => {
    const statusMatch = filterStatus === 'All' ? true : assignment.status === filterStatus;
    const batchMatch = assignment.batch === selectedBatch;
    return statusMatch && batchMatch;
  });

  const availableBatches = ['2024', '2025', '2026', '2027'];

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this assignment?')) {
      setAssignments(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleCreate = () => {
    if (!newTitle || !newUnit || !newDate) {
      alert("Please fill in Title, Unit, and Due Date.");
      return;
    }

    const newAssignment: Assignment = {
      id: `A${Date.now()}`,
      title: newTitle,
      unit: newUnit,
      description: newDesc,
      dueDate: newDate,
      status: newStatus,
      batch: selectedBatch, // Assigned to current view batch
      submissions: 0
    };

    setAssignments([newAssignment, ...assignments]);
    setShowCreateModal(false);
    resetForm();
  };

  const openDuplicateModal = (assignment: Assignment) => {
    setAssignmentToDuplicate(assignment);
    setNewDate(''); // Force user to pick a new date
    setNewStatus('Draft'); // Default to draft for safety
    setTargetBatch(selectedBatch === '2025' ? '2026' : '2025'); // Smart default switch
    setShowDuplicateModal(true);
  };

  const handleDuplicate = () => {
    if (!assignmentToDuplicate || !newDate) {
        alert("Please select a due date for the new batch.");
        return;
    }

    const newAssignment: Assignment = {
        ...assignmentToDuplicate,
        id: `A${Date.now()}`,
        batch: targetBatch,
        dueDate: newDate,
        status: newStatus,
        submissions: 0 // Reset submissions
    };

    setAssignments([newAssignment, ...assignments]);
    setShowDuplicateModal(false);
    setAssignmentToDuplicate(null);
    resetForm();
    
    // Optionally switch view to the target batch so the user sees it immediately
    setSelectedBatch(targetBatch);
  };

  const resetForm = () => {
    setNewTitle('');
    setNewUnit(SYLLABUS_UNITS[0]?.name || '');
    setNewDesc('');
    setNewDate('');
    setNewStatus('Draft');
  };

  const handleGenerateAI = async () => {
    if (!aiTopic) return;
    setIsGenerating(true);
    
    try {
      const selectedUnit = SYLLABUS_UNITS.find(u => u.id === aiUnitId)?.name || "General ICT";
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const prompt = `
        You are an expert ICT Tutor for Sri Lankan A-Level students.
        Create a short assignment for the unit "${selectedUnit}".
        Topic: ${aiTopic}.
        Difficulty: ${aiDifficulty}.
        
        Return ONLY a JSON object with this format:
        {
          "title": "A short engaging title",
          "description": "The assignment instructions, problems, or questions in plain text or markdown."
        }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
      });

      const text = response.text;
      if (text) {
        const result = JSON.parse(text);
        setGeneratedContent({
            title: result.title,
            content: result.description
        });
      }
    } catch (error) {
      console.error("Gemini Error:", error);
      alert("Failed to generate content. Please ensure API Key is configured.");
    } finally {
      setIsGenerating(false);
    }
  };

  const saveGeneratedAssignment = () => {
    if (generatedContent) {
        const newAssignment: Assignment = {
            id: `A${Date.now()}`,
            title: generatedContent.title,
            description: generatedContent.content,
            unit: SYLLABUS_UNITS.find(u => u.id === aiUnitId)?.name || 'General',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            status: 'Draft',
            batch: selectedBatch,
            submissions: 0
        };
        setAssignments([newAssignment, ...assignments]);
        setShowAIModal(false);
        setGeneratedContent(null);
        setAiTopic('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">Assignment Manager</h2>
            <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-gray-500">Managing Batch:</span>
                <select 
                    value={selectedBatch}
                    onChange={(e) => setSelectedBatch(e.target.value)}
                    className="bg-white border border-gray-300 text-gray-800 text-sm font-bold rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-1.5"
                >
                    {availableBatches.map(b => <option key={b} value={b}>A/L {b}</option>)}
                </select>
            </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex bg-gray-100 p-1 rounded-lg self-start sm:self-center">
                {['All', 'Published', 'Draft', 'Closed'].map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilterStatus(status as any)}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                            filterStatus === status
                                ? 'bg-white text-gray-800 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            <div className="flex space-x-3">
                <button 
                    onClick={() => setShowAIModal(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                    <Sparkles size={18} />
                    <span className="hidden sm:inline">AI Generator</span>
                </button>
                <button 
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus size={18} />
                    <span className="hidden sm:inline">Create New</span>
                </button>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredAssignments.length > 0 ? (
            filteredAssignments.map((assignment) => (
            <div key={assignment.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-1">
                        <h3 className="text-lg font-semibold text-gray-800">{assignment.title}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            assignment.status === 'Published' ? 'bg-green-100 text-green-700' :
                            assignment.status === 'Draft' ? 'bg-gray-100 text-gray-700' :
                            'bg-red-100 text-red-700'
                        }`}>
                            {assignment.status}
                        </span>
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-600 border border-blue-100">
                            Batch {assignment.batch}
                        </span>
                    </div>
                    <p className="text-sm text-blue-600 font-medium mb-1">{assignment.unit}</p>
                    <p className="text-sm text-gray-500 line-clamp-1">{assignment.description}</p>
                </div>
                
                <div className="flex items-center space-x-6 border-t md:border-t-0 pt-4 md:pt-0">
                    <div className="text-center">
                        <div className="text-lg font-bold text-gray-800">{assignment.submissions}</div>
                        <div className="text-xs text-gray-500">Submissions</div>
                    </div>
                    <div className="text-right min-w-[100px]">
                        <div className="text-sm font-medium text-gray-800">Due</div>
                        <div className="text-sm text-gray-500">{assignment.dueDate}</div>
                    </div>
                    <div className="flex items-center space-x-2 border-l pl-4 ml-2">
                         <button 
                            onClick={() => openDuplicateModal(assignment)}
                            title="Assign to another Batch"
                            className="p-2 text-gray-400 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                        >
                            <Copy size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                            <Edit2 size={18} />
                        </button>
                        <button 
                            onClick={() => handleDelete(assignment.id)}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>
            </div>
            ))
        ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-100 border-dashed">
                <Users className="mx-auto text-gray-300 mb-3" size={32} />
                <p className="text-gray-500 font-medium">No assignments found for Batch {selectedBatch}</p>
                <div className="mt-2 text-sm text-gray-400">
                    Try changing the filter or create a new assignment for this batch.
                </div>
            </div>
        )}
      </div>

      {/* AI Generator Modal */}
      {showAIModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-purple-50 to-white">
                    <div className="flex items-center space-x-2 text-purple-700">
                        <Sparkles size={24} />
                        <h3 className="text-xl font-bold">AI Assignment Generator</h3>
                    </div>
                    <button onClick={() => setShowAIModal(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="p-6 space-y-4">
                    {!generatedContent ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Target Batch</label>
                                <div className="text-sm font-bold text-gray-800 bg-gray-50 p-2 rounded border border-gray-200">
                                    A/L {selectedBatch}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Syllabus Unit</label>
                                <select 
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                    value={aiUnitId}
                                    onChange={(e) => setAiUnitId(Number(e.target.value))}
                                >
                                    {SYLLABUS_UNITS.map(unit => (
                                        <option key={unit.id} value={unit.id}>Unit {unit.id}: {unit.name} (Gr{unit.grade})</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Specific Topic</label>
                                <input 
                                    type="text" 
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                    placeholder="e.g., Python Lists, TCP vs UDP, ER Diagrams"
                                    value={aiTopic}
                                    onChange={(e) => setAiTopic(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                                <div className="flex space-x-4">
                                    {['Easy', 'Medium', 'Hard'].map(d => (
                                        <label key={d} className="flex items-center space-x-2 cursor-pointer">
                                            <input 
                                                type="radio" 
                                                name="difficulty" 
                                                value={d}
                                                checked={aiDifficulty === d}
                                                onChange={(e) => setAiDifficulty(e.target.value)}
                                                className="text-purple-600 focus:ring-purple-500"
                                            />
                                            <span>{d}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4">
                                <button 
                                    onClick={handleGenerateAI}
                                    disabled={!aiTopic || isGenerating}
                                    className={`w-full py-3 rounded-xl font-semibold flex justify-center items-center space-x-2 ${
                                        isGenerating 
                                        ? 'bg-gray-100 text-gray-400' 
                                        : 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-200'
                                    }`}
                                >
                                    {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                                    <span>{isGenerating ? 'Gemini is thinking...' : 'Generate Assignment'}</span>
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                                <h4 className="font-bold text-gray-800 text-lg mb-2">{generatedContent.title}</h4>
                                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                                    {generatedContent.content}
                                </div>
                            </div>
                            <div className="flex space-x-3 pt-2">
                                <button 
                                    onClick={saveGeneratedAssignment}
                                    className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg hover:bg-purple-700 font-medium"
                                >
                                    Use This Assignment
                                </button>
                                <button 
                                    onClick={() => setGeneratedContent(null)}
                                    className="flex-1 bg-white border border-gray-300 text-gray-700 py-2.5 rounded-lg hover:bg-gray-50 font-medium"
                                >
                                    Try Again
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
      
      {/* Manual Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-xl p-0 shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-800">Create New Assignment</h3>
                    <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-4">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Assignment Title</label>
                        <input 
                            type="text"
                            placeholder="e.g., Database Normalization Quiz" 
                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                        />
                    </div>

                     {/* Batch Display */}
                     <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                            <Users size={14} /> Assigning to Batch
                        </label>
                        <div className="w-full border border-gray-200 bg-gray-50 rounded-lg p-2.5 text-gray-600 font-medium">
                            A/L {selectedBatch}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Unit */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                                <Book size={14} /> Syllabus Unit
                            </label>
                            <select 
                                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                value={newUnit}
                                onChange={(e) => setNewUnit(e.target.value)}
                            >
                                {SYLLABUS_UNITS.map(unit => (
                                    <option key={unit.id} value={unit.name}>
                                        Unit {unit.id}: {unit.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        {/* Due Date */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                                <Calendar size={14} /> Due Date
                            </label>
                            <input 
                                type="date"
                                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                            <AlignLeft size={14} /> Description / Instructions
                        </label>
                        <textarea 
                            rows={4}
                            placeholder="Enter detailed instructions for the students..."
                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                        />
                    </div>

                    {/* Status */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Initial Status</label>
                        <div className="flex space-x-2">
                            {['Draft', 'Published', 'Closed'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setNewStatus(status as any)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                                        newStatus === status
                                        ? 'bg-blue-50 border-blue-200 text-blue-700 ring-1 ring-blue-500'
                                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-b-xl flex justify-end space-x-3 border-t border-gray-100">
                    <button 
                        onClick={() => setShowCreateModal(false)} 
                        className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-white font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleCreate} 
                        className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-200 font-medium transition-colors flex items-center gap-2"
                    >
                        <Plus size={18} />
                        Create Assignment
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Duplicate / Assign to Batch Modal */}
      {showDuplicateModal && assignmentToDuplicate && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md p-0 shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-800">Assign to Another Batch</h3>
                    <button onClick={() => setShowDuplicateModal(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-4">
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mb-4">
                        <p className="text-sm text-blue-800 font-medium">Copying content from:</p>
                        <p className="text-blue-900 font-bold truncate">{assignmentToDuplicate.title}</p>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Target Batch</label>
                        <select 
                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500"
                            value={targetBatch}
                            onChange={(e) => setTargetBatch(e.target.value)}
                        >
                            {availableBatches.map(b => (
                                <option key={b} value={b}>A/L {b}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">New Due Date</label>
                        <input 
                            type="date"
                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500"
                            value={newDate}
                            onChange={(e) => setNewDate(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Initial Status</label>
                        <div className="flex space-x-2">
                            {['Draft', 'Published'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setNewStatus(status as any)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
                                        newStatus === status
                                        ? 'bg-blue-50 border-blue-200 text-blue-700 ring-1 ring-blue-500'
                                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-b-xl flex justify-end space-x-3 border-t border-gray-100">
                    <button 
                        onClick={() => setShowDuplicateModal(false)} 
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-white font-medium"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleDuplicate} 
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium flex items-center gap-2"
                    >
                        <Copy size={16} />
                        Assign & Copy
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentManager;
