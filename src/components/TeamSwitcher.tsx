import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Check, Plus } from 'lucide-react';

interface Team {
  teamId: string;
  name: string;
  description: string;
  dateCreated: string;
}

interface TeamSwitcherProps {
  teams: Team[];
  currentTeam: Team | null;
  onTeamChange: (team: Team) => void;
  onCreateTeam: () => void;
}

export function TeamSwitcher({ teams, currentTeam, onTeamChange, onCreateTeam }: TeamSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-2 hover:bg-gray-100 rounded-lg p-2 transition-colors"
      >
        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-white">
            {currentTeam ? getInitials(currentTeam.name) : '?'}
          </span>
        </div>
        <span className="flex-1 text-left truncate">
          {currentTeam ? currentTeam.name : 'Chọn Workspace'}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Dropdown Menu */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 top-full mt-2 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-20"
            >
              <div className="p-2 border-b border-gray-100">
                <p className="text-gray-500 px-2 py-1">Workspaces của bạn</p>
              </div>

              <div className="max-h-64 overflow-y-auto">
                {teams.map((team) => (
                  <button
                    key={team.teamId}
                    onClick={() => {
                      onTeamChange(team);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-white">{getInitials(team.name)}</span>
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-gray-900 truncate">{team.name}</p>
                      {team.description && (
                        <p className="text-gray-500 truncate">{team.description}</p>
                      )}
                    </div>
                    {currentTeam?.teamId === team.teamId && (
                      <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              <div className="p-2 border-t border-gray-100">
                <button 
                  onClick={() => {
                    onCreateTeam();
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
                >
                  <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Plus className="w-4 h-4 text-gray-600" />
                  </div>
                  <span>Tạo Workspace mới</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
