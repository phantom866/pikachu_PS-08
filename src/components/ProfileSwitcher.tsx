import { useStore, profiles } from '../store';
import type { UserProfile } from '../store';
import { motion } from 'framer-motion';

export default function ProfileSwitcher() {
  const { activeProfileId, setActiveProfile } = useStore();

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 mb-2">Team Sync</h3>
      <div className="flex gap-2 lg:flex-col overflow-x-auto pb-2 lg:pb-0">
        {(Object.keys(profiles) as UserProfile[]).map((id) => {
          const profile = profiles[id];
          const isActive = id === activeProfileId;
          return (
            <motion.button
              key={id}
              whileHover={{ scale: 1.02 }}
              onClick={() => setActiveProfile(id)}
              className={`flex items-center gap-3 p-2 rounded-xl transition-all cursor-pointer border ${
                isActive 
                  ? 'bg-white/10 border-white/20 shadow-lg' 
                  : 'border-transparent hover:bg-white/5 opacity-60 hover:opacity-100'
              }`}
            >
              <div 
                className="w-10 h-10 rounded-full border-2 overflow-hidden flex-shrink-0"
                style={{ borderColor: isActive ? profile.color : 'transparent' }}
              >
                <img src={profile.avatarUrl} alt={id} className="w-full h-full object-cover" />
              </div>
              <div className="text-left hidden lg:block">
                <div className="font-bold text-sm" style={{ color: isActive ? profile.color : 'white' }}>{id}</div>
                <div className="text-xs text-white/50">{profile.role}</div>
              </div>
              {isActive && (
                <motion.div 
                  layoutId="activeProfileIndicator" 
                  className="w-1 h-6 rounded-full hidden lg:block ml-auto"
                  style={{ backgroundColor: profile.color }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
