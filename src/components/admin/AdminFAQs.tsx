import React, { useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { FAQ } from '../../types';
import { useEscapeKey } from '../../utils/useEscapeKey';

interface AdminFAQsProps {
  faqs: FAQ[];
  onSaveFAQ: (faq: FAQ) => void;
  onDeleteFAQ: (id: string) => void;
}

export const AdminFAQs: React.FC<AdminFAQsProps> = ({
  faqs,
  onSaveFAQ,
  onDeleteFAQ
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentFAQ, setCurrentFAQ] = useState<FAQ | null>(null);

  useEscapeKey(isEditing, () => setIsEditing(false));

  const handleStartCreate = () => {
    setCurrentFAQ({
      id: 'faq-' + Date.now(),
      question: '',
      answer: '',
      category: 'Products'
    });
    setIsEditing(true);
  };

  const handleStartEdit = (f: FAQ) => {
    setCurrentFAQ({ ...f });
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentFAQ || !currentFAQ.question.trim() || !currentFAQ.answer.trim()) return;
    onSaveFAQ(currentFAQ);
    setIsEditing(false);
    setCurrentFAQ(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
            Frequently Asked Questions Management
          </h2>
          <p className="text-xs text-[#7A8074]">
            Edit customer education articles, Shilajit dosage protocols, and delivery information
          </p>
        </div>

        <button
          onClick={handleStartCreate}
          className="px-4 py-2.5 bg-[#1C3F30] hover:bg-[#142C22] text-[#FBF9F5] text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New FAQ Entry</span>
        </button>
      </div>

      {/* FAQs List */}
      <div className="space-y-3">
        {faqs.map((faq) => (
          <div
            key={faq.id}
            className="p-5 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5 flex-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C89B53] block">
                {faq.category}
              </span>
              <h4 className="font-serif text-base font-medium text-[#1C3F30]">
                {faq.question}
              </h4>
              <p className="text-xs text-[#52574E] leading-relaxed font-light">
                {faq.answer}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleStartEdit(faq)}
                className="p-1.5 text-[#52574E] hover:text-[#1C3F30] rounded-md hover:bg-[#F4F1EA]"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Delete this FAQ question?')) {
                    onDeleteFAQ(faq.id);
                  }
                }}
                className="p-1.5 text-[#9BA195] hover:text-red-600 rounded-md hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create FAQ Modal */}
      {isEditing && currentFAQ && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsEditing(false)}
        >
          <div 
            className="bg-[#FBF9F5] w-full max-w-xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-[#1C3F30]">
                {currentFAQ.question ? 'Edit Question Entry' : 'Create FAQ Question'}
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1 rounded-lg text-[#7A8074] hover:text-[#1C1E1B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Category
                </label>
                <select
                  value={currentFAQ.category}
                  onChange={(e) => setCurrentFAQ({ ...currentFAQ, category: e.target.value as any })}
                  className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                >
                  <option value="Products">Products</option>
                  <option value="Authenticity">Authenticity</option>
                  <option value="Usage">Usage &amp; Rituals</option>
                  <option value="Orders & Delivery">Orders &amp; Delivery</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Question *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. How do I test the purity of Himalluxe Shilajit?"
                  value={currentFAQ.question}
                  onChange={(e) => setCurrentFAQ({ ...currentFAQ, question: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Detailed Answer *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Provide clarity with botanical rigor..."
                  value={currentFAQ.answer}
                  onChange={(e) => setCurrentFAQ({ ...currentFAQ, answer: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#EAE6DF]">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 font-medium text-[#52574E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] rounded-lg transition-colors"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
