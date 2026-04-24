import { useState } from 'react';
import { useStore } from '../store';
import { motion, AnimatePresence } from 'framer-motion';

export default function APIModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { apiKey, setApiKey } = useStore();
  const [val, setVal] = useState(apiKey);

  const handleSave = () => {
    setApiKey(val);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div 
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: -20 }}
            className="w-full max-w-md p-8 text-center bg-midnight-2 border border-crimson rounded-sm shadow-[0_0_40px_rgba(193,18,31,0.5),inset_0_1px_0_rgba(255,255,255,0.05)]"
            onClick={e => e.stopPropagation()}
          >
            <h2 className="font-title text-crimson text-2xl tracking-widest" style={{ textShadow: '0 0 12px var(--color-crimson)' }}>
              DEMON SLAYER CORPS
            </h2>
            <div className="text-gold tracking-[3px] text-xs mt-1 mb-5 opacity-80">認証キー — API Access</div>
            
            <div className="h-px w-full my-4" style={{ background: 'linear-gradient(90deg, transparent, var(--color-crimson), transparent)' }} />
            
            <p className="text-sm text-ghost-dim mb-4 leading-relaxed">
              To communicate with the intelligence crows, bind an OpenAI compatible key. If left blank, we will mock the responses!
            </p>
            
            <input 
              type="password" 
              placeholder="sk-..." 
              value={val}
              onChange={e => setVal(e.target.value)}
              className="w-full bg-black/50 border border-crimson-dim text-ghost text-sm p-3 rounded-sm outline-none transition-all focus:border-crimson focus:shadow-[0_0_12px_rgba(193,18,31,0.4)] mb-4"
            />
            
            <button onClick={handleSave} className="ds-btn w-full">
              Bind Key 刀
            </button>
            <p className="text-xs text-white/30 mt-4 leading-relaxed">
              Your key is stored locally in your browser and never sent anywhere except directly to the AI service.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
