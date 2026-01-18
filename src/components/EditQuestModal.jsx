import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target } from 'lucide-react';
import QuestForm from './QuestForm';

const EditQuestModal = ({ onClose, onUpdate, quest }) => {
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg"
            >
                <div className="glass-panel p-6 rounded-2xl relative">
                    <h3 className="text-lg font-bold text-white mb-4">Edit Quest</h3>
                    <QuestForm
                        initialValues={quest}
                        onSubmit={(data) => onUpdate(quest.id, data)}
                    />
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-500 hover:text-white"
                        title="Close"
                    >
                        <Target className="rotate-45" size={20} />
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default EditQuestModal;
