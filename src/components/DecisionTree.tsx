import { useState } from 'react';
import { ArrowLeft, ChevronRight, FileText, CheckCircle, AlertTriangle, Users, MapPin, RotateCcw, Clipboard, Check } from 'lucide-react';

// Focus state contacts configuration
const focusStateContacts: Record<string, { code: string; person: string }> = {
  "Arizona": { code: "K1", person: "Valerie El Ghouti" },
  "Florida": { code: "K2", person: "Kristen Rodriguez" },
  "Georgia": { code: "K3", person: "Monica Spencer and Laura Kaufmann" },
  "North Carolina": { code: "K4", person: "Kobie Wright" },
  "Ohio": { code: "K5", person: "Shelly Jarrett Bromberg" },
  "Pennsylvania": { code: "K6", person: "Krystle Knight" },
  "Texas": { code: "K7", person: "Zuanny Ibarguen and Cecile Blumm" },
  "Wisconsin": { code: "K8", person: "Devonte Yates" }
};

const noVoterIDStates = [
  "California", "Oregon", "Nevada", "New Mexico", "Minnesota",
  "Illinois", "Maryland", "New York", "Vermont", "New Jersey",
  "Massachusetts", "Maine"
];

const allStates = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada",
  "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina",
  "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
  "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
];

type NodeAnswer = {
  text: string;
  next: string | (() => string);
};

type Node = {
  question: string | (() => string);
  answers?: NodeAnswer[];
  type?: 'urgent' | 'regular' | 'no-assistance';
};

type HistoryItem = {
  id: string;
  question: string;
  answers: string[];
  selectedAnswer: string | null;
};

type Theme = 'light' | 'dark';
type TextSize = 'small' | 'medium' | 'large';

interface DecisionTreeProps {
  theme: Theme;
  textSize: TextSize;
  colors: any;
  highContrast: boolean;
}

export function DecisionTree({ theme, colors }: DecisionTreeProps) {
  const [selectedState, setSelectedState] = useState<string>("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Define all nodes
  const getNodes = (): Record<string, Node> => {
    const nodes: Record<string, Node> = {
      B: {
        question: "Voter is 16+ years old and a US citizen?",
        answers: [
          { text: "Yes", next: "C" },
          { text: "No", next: "G" }
        ]
      },

      NV1: {
        question: "Has the voter registration deadline for an upcoming election already passed and the voter is not currently registered to vote in <a href='https://voteriders.turbovote.org/how-to-vote/nv' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>NV</a>?",
        answers: [
          { text: "No", next: "I" },
          { text: "Yes", next: "B" }
        ]
      },

      C: {
        question: "Voter lacks an up-to-date, unexpired state-issued ID or driver's license in their state?",
        answers: [
          { text: "Yes", next: "D" },
          { text: "No", next: () => selectedState === "Nevada" ? "I" : "H" }
        ]
      },

      D: {
        question: "Needs ID for an impending deadline (e.g., <a href='http://VoteRiders.org/Vote' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>to vote</a>, job offer pending their ability to show ID by a certain date OR must complete a housing application by a given date)?",
        answers: [
          { text: "Yes", next: "F" },
          { text: "No", next: "F" }
        ]
      },

      F: {
        question: "Solved: Refer to VIDA as regular priority (do not tag in Slack). Go over the <a href='https://drive.google.com/file/d/1v9CCQor2FMF6XFPu_sgFjx3o99ttNT1H/view' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>Voter Agreement</a> with the voter prior to sending the ticket to ID Assist and check the corresponding box in Zendesk.",
        type: "regular"
      },

      G: {
        question: "Is minor child who needs birth certificate for housing?",
        answers: [
          { text: "Yes", next: "J" },
          { text: "No", next: "I" }
        ]
      },

      H: {
        question: () => {
          if (selectedState === "Arizona") {
            return "Needs just birth certificate for voter registration, housing, or employment?";
          } else if (selectedState === "New Hampshire") {
            return "Needs just birth certificate for voter registration, housing, or employment?";
          } else {
            return "Needs just birth certificate for housing or employment?";
          }
        },
        answers: [
          { text: "Yes", next: "BC1" },
          { text: "No", next: "I" }
        ]
      },

      BC1: {
        question: () => {
          if (selectedState === "Arizona") {
            return "Needs BC for an impending deadline (<a href='https://www.voteriders.org/register/arizona/' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>to register to vote in a state/local election</a>, job offer pending their ability to show ID by a certain date, OR must complete a housing application by a given date)?";
          } else if (selectedState === "New Hampshire") {
            return "Needs BC for an impending deadline (<a href='https://www.voteriders.org/register/new-hampshire/' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>to register to vote in a state/local election</a>, job offer pending their ability to show ID by a certain date, OR must complete a housing application by a given date)?";
          } else {
            return "Needs BC for an impending deadline (job offer pending their ability to show ID by a certain date OR must complete a housing application by a given date)?";
          }
        },
        answers: [
          { text: "Yes", next: "BC_URGENT" },
          { text: "No", next: "BC_REGULAR" }
        ]
      },

      BC_URGENT: {
        question: "Solved: Refer to VIDA as regular priority (do not tag in Slack). Go over the <a href='https://drive.google.com/file/d/1v9CCQor2FMF6XFPu_sgFjx3o99ttNT1H/view' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>Voter Agreement</a> with the voter prior to sending the ticket to ID Assist and check the corresponding box in Zendesk.",
        type: "regular"
      },

      BC_REGULAR: {
        question: "Solved: Refer to VIDA as regular priority (do not tag in Slack). Go over the <a href='https://drive.google.com/file/d/1v9CCQor2FMF6XFPu_sgFjx3o99ttNT1H/view' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>Voter Agreement</a> with the voter prior to sending the ticket to ID Assist and check the corresponding box in Zendesk.",
        type: "regular"
      },

      I: {
        question: "VR is unable to provide assistance. Reference community resource guide for alternative organizations.",
        type: "no-assistance"
      },

      J: {
        question: "Solved: Refer to VIDA as regular priority (do not tag in Slack). Go over the <a href='https://drive.google.com/file/d/1v9CCQor2FMF6XFPu_sgFjx3o99ttNT1H/view' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>Voter Agreement</a> with the voter prior to sending the ticket to ID Assist and check the corresponding box in Zendesk.",
        type: "regular"
      },

      NVJ: {
        question: "Solved: Refer to VIDA as regular priority (do not tag in Slack). Go over the <a href='https://drive.google.com/file/d/1v9CCQor2FMF6XFPu_sgFjx3o99ttNT1H/view' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>Voter Agreement</a> with the voter prior to sending the ticket to ID Assist and check the corresponding box in Zendesk.",
        type: "regular"
      },

      L: {
        question: "Solved: Refer to VIDA as regular priority (do not tag in Slack). Go over the <a href='https://drive.google.com/file/d/1v9CCQor2FMF6XFPu_sgFjx3o99ttNT1H/view' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>Voter Agreement</a> with the voter prior to sending the ticket to ID Assist and check the corresponding box in Zendesk.",
        type: "regular"
      }
    };

    // Add K1-K8 nodes for focus states
    Object.values(focusStateContacts).forEach(({ code }) => {
      nodes[code] = {
        question: `Solved: Refer to VIDA as regular priority (do not tag in Slack). Go over the <a href='https://drive.google.com/file/d/1v9CCQor2FMF6XFPu_sgFjx3o99ttNT1H/view' target='_blank' class='text-[#4A90E2] hover:text-[#1AC166] underline'>Voter Agreement</a> with the voter prior to sending the ticket to ID Assist and check the corresponding box in Zendesk.`,
        type: "regular"
      };
    });

    return nodes;
  };

  const nodes = getNodes();

  const handleStateSelect = () => {
    if (!selectedState) {
      alert("Please select a state first.");
      return;
    }

    const initialHistory: HistoryItem = {
      id: "STATE_SELECT",
      question: "State selection",
      answers: [selectedState],
      selectedAnswer: selectedState
    };

    setHistory([initialHistory]);
    setShowSummary(false);

    // Determine first node based on state
    let firstNode = "B";
    if (noVoterIDStates.includes(selectedState) && selectedState !== "Nevada") {
      firstNode = "I";
    } else if (selectedState === "Nevada") {
      firstNode = "NV1";
    }

    setCurrentNodeId(firstNode);
  };

  const handleAnswer = (answer: NodeAnswer) => {
    if (!currentNodeId) return;

    setIsTransitioning(true);
    
    setTimeout(() => {
      // Update history with selected answer
      const newHistory = [...history];
      if (newHistory.length > 0 && newHistory[newHistory.length - 1].id === currentNodeId) {
        newHistory[newHistory.length - 1].selectedAnswer = answer.text;
      }
      setHistory(newHistory);

      // Determine next node
      let nextNodeId = typeof answer.next === "function" ? answer.next() : answer.next;

      // Special case for Nevada
      if (selectedState === "Nevada" && currentNodeId === "C" && answer.text === "Yes") {
        nextNodeId = "NVJ";
      }

      setCurrentNodeId(nextNodeId);
      setIsTransitioning(false);
    }, 200);
  };

  const handleBack = () => {
    if (showSummary) {
      setShowSummary(false);
      return;
    }

    if (history.length <= 1) {
      handleRestart();
      return;
    }

    setIsTransitioning(true);
    setTimeout(() => {
      const newHistory = [...history];
      newHistory.pop();

      const prev = newHistory[newHistory.length - 1];

      if (prev.id === "STATE_SELECT") {
        handleRestart();
      } else {
        setHistory(newHistory);
        setCurrentNodeId(prev.id);
      }
      setIsTransitioning(false);
    }, 200);
  };

  const handleRestart = () => {
    setSelectedState("");
    setHistory([]);
    setCurrentNodeId(null);
    setShowSummary(false);
  };

  const buildDecisionHistoryText = () => {
    const lines: string[] = [];
    // Skip the first entry (state selection) and last entry (solution)
    const relevantHistory = history.slice(1, -1);
    relevantHistory.forEach((h, idx) => {
      const q = h.question.replace(/<[^>]+>/g, '').trim();
      lines.push(`${idx + 1}. ${q}`);
      lines.push(`Answer: ${h.selectedAnswer}`);
    });
    return lines.join('\n');
  };

  const copyDecisionHistory = async () => {
    const text = buildDecisionHistoryText();
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
        return;
      } catch (e) {
        console.warn('Clipboard API failed', e);
      }
    }
    
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      alert('Copy to clipboard failed.');
    }
  };

  const getSolutionIcon = (type?: string) => {
    switch (type) {
      case "urgent":
        return <AlertTriangle className="w-8 h-8" style={{ color: '#EF4444' }} />;
      case "regular":
        return <CheckCircle className="w-8 h-8" style={{ color: '#1AC166' }} />;
      case "no-assistance":
        return <Users className="w-8 h-8" style={{ color: '#4A90E2' }} />;
      default:
        return <CheckCircle className="w-8 h-8" style={{ color: '#1AC166' }} />;
    }
  };

  const getSolutionColor = (type?: string) => {
    switch (type) {
      case "urgent":
        return { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.3)' };
      case "regular":
        return { bg: 'rgba(26, 193, 102, 0.1)', border: 'rgba(26, 193, 102, 0.3)' };
      case "no-assistance":
        return { bg: 'rgba(74, 144, 226, 0.1)', border: 'rgba(74, 144, 226, 0.3)' };
      default:
        return { bg: 'rgba(26, 193, 102, 0.1)', border: 'rgba(26, 193, 102, 0.3)' };
    }
  };

  const getSolutionTitle = (type?: string) => {
    switch (type) {
      case "urgent":
        return "Urgent Action Required";
      case "regular":
        return "Regular Priority";
      case "no-assistance":
        return "Unable to Assist";
      default:
        return "Result";
    }
  };

  // Render state selection
  if (!currentNodeId) {
    return (
      <div 
        className="rounded-xl p-8"
        style={{ 
          backgroundColor: colors.bg,
          border: `1px solid ${colors.border}`
        }}
      >
        <div className="flex items-center gap-3 mb-6">
          <MapPin className="w-5 h-5" style={{ color: colors.primary }} />
          <h2 style={{ color: colors.text, fontWeight: '600' }}>Select Voter's State</h2>
        </div>
        <p className="mb-6" style={{ color: colors.textSecondary }}>
          Choose the state where the voter needs assistance.
        </p>

        <select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          className="w-full px-4 py-3 rounded-lg mb-6 outline-none transition-all"
          style={{ 
            backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FAFAFA', 
            border: `1.5px solid ${colors.border}`,
            color: colors.text
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = colors.primary;
            e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#FFFFFF';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = colors.border;
            e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FAFAFA';
          }}
        >
          <option value="">Choose a state...</option>
          {allStates.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        {selectedState && (
          <div className="space-y-4">
            {focusStateContacts[selectedState] && (
              <div 
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
                style={{ 
                  backgroundColor: 'rgba(74, 144, 226, 0.2)', 
                  color: '#4A90E2',
                  border: '1px solid rgba(74, 144, 226, 0.4)'
                }}
              >
                Focus State
              </div>
            )}

            <button
              onClick={handleStateSelect}
              className="w-full px-6 py-3 rounded-lg text-white transition-all"
              style={{ backgroundColor: colors.success }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.02)';
                e.currentTarget.style.boxShadow = `0 10px 25px ${theme === 'dark' ? 'rgba(45, 211, 111, 0.3)' : 'rgba(26, 193, 102, 0.3)'}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              Start Decision Tree
            </button>
          </div>
        )}
      </div>
    );
  }

  // Render summary
  if (showSummary) {
    return (
      <div 
        className="rounded-xl p-8"
        style={{ 
          backgroundColor: '#FFFFFF',
          border: '1px solid rgba(0,0,0,0.08)'
        }}
      >
        <div className="flex items-center gap-3 mb-8">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'rgba(74, 144, 226, 0.15)' }}
          >
            <FileText className="w-5 h-5" style={{ color: '#4A90E2' }} />
          </div>
          <h2 style={{ color: '#191919', fontWeight: '600' }}>Response Summary</h2>
        </div>

        <div className="space-y-6 mb-10">
          {history.map((h, index) => (
            <div 
              key={index} 
              className="flex items-start gap-3 pb-6"
              style={{ borderBottom: index < history.length - 1 ? '1px solid #F0F0F0' : 'none' }}
            >
              <div 
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm"
                style={{ backgroundColor: '#1AC166', fontWeight: '600' }}
              >
                {index + 1}
              </div>
              <div className="flex-1">
                <div 
                  className="mb-2"
                  style={{ color: '#191919' }}
                  dangerouslySetInnerHTML={{ __html: h.question }}
                />
                {h.selectedAnswer && (
                  <div 
                    className="text-sm"
                    style={{ color: '#1AC166' }}
                  >
                    → {h.selectedAnswer}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleBack}
            className="px-5 py-3 rounded-xl transition-all flex items-center gap-2"
            style={{ 
              backgroundColor: '#F5F5F5',
              color: '#666666',
              border: '1px solid #E5E5E5'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#EBEBEB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#F5F5F5';
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <button
            onClick={handleRestart}
            className="flex-1 px-5 py-3 rounded-xl transition-all text-white"
            style={{ backgroundColor: '#1AC166' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#15a557';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#1AC166';
            }}
          >
            Start New Decision
          </button>
        </div>
      </div>
    );
  }

  // Render current question
  const currentNode = nodes[currentNodeId];
  if (!currentNode) {
    return (
      <div className="rounded-xl p-8" style={{ backgroundColor: '#FFFFFF' }}>
        <p style={{ color: 'red' }}>Node {currentNodeId} missing.</p>
      </div>
    );
  }

  const questionText = typeof currentNode.question === "function" 
    ? currentNode.question() 
    : currentNode.question;

  // Add to history if not already there
  if (history.length === 0 || history[history.length - 1].id !== currentNodeId) {
    setHistory([...history, {
      id: currentNodeId,
      question: questionText,
      answers: currentNode.answers ? currentNode.answers.map(a => a.text) : [],
      selectedAnswer: null
    }]);
  }

  const isTerminalNode = !currentNode.answers;

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      {!isTerminalNode && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm" style={{ color: '#999999' }}>Progress</span>
            <span className="text-sm" style={{ color: '#1AC166' }}>
              Question {history.length}
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#E5E5E5' }}>
            <div 
              className="h-full transition-all duration-500 rounded-full"
              style={{ 
                backgroundColor: '#1AC166',
                width: `${Math.min((history.length / 8) * 100, 90)}%`
              }}
            />
          </div>
        </div>
      )}

      {/* State Badge */}
      <div className="flex items-center gap-3 flex-wrap">
        <div 
          className="flex items-center gap-2 px-4 py-2 rounded-lg"
          style={{ backgroundColor: colors.bg, border: `1px solid ${colors.border}` }}
        >
          <MapPin className="w-4 h-4" style={{ color: colors.primary }} />
          <span className="text-sm" style={{ color: colors.text }}>{selectedState}</span>
        </div>
        {focusStateContacts[selectedState] && (
          <div 
            className="px-3 py-1.5 rounded-lg text-sm"
            style={{ 
              backgroundColor: 'rgba(74, 144, 226, 0.2)', 
              color: '#4A90E2',
              border: '1px solid rgba(74, 144, 226, 0.4)'
            }}
          >
            Focus State
          </div>
        )}
      </div>

      {/* Question Card */}
      <div 
        className={`rounded-xl overflow-hidden transition-all duration-300 ${
          isTransitioning ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
        }`}
        style={{ 
          backgroundColor: colors.bg,
          border: `1px solid ${colors.border}`
        }}
      >
        {isTerminalNode ? (
          // Solution Screen
          <div>
            <div 
              className="p-8 rounded-xl border-2"
              style={{ 
                backgroundColor: getSolutionColor(currentNode.type).bg,
                borderColor: getSolutionColor(currentNode.type).border
              }}
            >
              <div className="flex flex-col items-center text-center mb-6">
                <div className="mb-4">
                  {getSolutionIcon(currentNode.type)}
                </div>
                <h2 style={{ color: colors.text, fontWeight: '600' }}>
                  {getSolutionTitle(currentNode.type)}
                </h2>
              </div>
              
              <div 
                className="leading-relaxed mb-6 rounded-lg p-6"
                style={{ 
                  backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)',
                  border: `1px solid ${colors.border}`,
                  color: colors.text
                }}
                dangerouslySetInnerHTML={{ __html: questionText }}
              />
              
              <div 
                className="rounded-lg p-5 mb-6"
                style={{ 
                  backgroundColor: theme === 'dark' ? 'rgba(245, 158, 11, 0.25)' : 'rgba(245, 158, 11, 0.15)',
                  borderLeft: '4px solid #F59E0B'
                }}
              >
                <p className="text-sm" style={{ color: colors.text }}>
                  <strong>Important:</strong> Copy and paste the decision history below into the internal notes in the voter's Zendesk ticket.
                </p>
              </div>
              
              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  onClick={copyDecisionHistory}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-white transition-all"
                  style={{ backgroundColor: copied ? colors.success : colors.primary }}
                  onMouseEnter={(e) => {
                    if (!copied) {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.boxShadow = `0 10px 25px ${theme === 'dark' ? 'rgba(74, 158, 255, 0.4)' : 'rgba(74, 144, 226, 0.3)'}`;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!copied) {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = 'none';
                    }
                  }}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      Copied decision history to clipboard!
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-4 h-4" />
                      Copy Decision History
                    </>
                  )}
                </button>
                <button
                  onClick={handleRestart}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all"
                  style={{ 
                    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#F5F5F5',
                    color: colors.textSecondary,
                    border: `1px solid ${colors.border}`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.15)' : '#EBEBEB';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#F5F5F5';
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                  Start Over
                </button>
              </div>
            </div>

            {/* Decision History */}
            {history.length > 1 && (
              <div className="p-8 border-t" style={{ borderColor: colors.border }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 style={{ color: colors.text, fontWeight: '600' }}>Decision History</h3>
                  <span className="text-sm" style={{ color: colors.textSecondary }}>
                    {history.length - 1} {history.length === 2 ? 'step' : 'steps'}
                  </span>
                </div>
                <div className="space-y-4">
                  {history.slice(1).map((entry, i) => (
                    <div 
                      key={i} 
                      className="flex items-start gap-3 pb-4"
                      style={{ 
                        borderBottom: i < history.length - 2 ? `1px solid ${colors.border}` : 'none'
                      }}
                    >
                      <div 
                        className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs"
                        style={{ backgroundColor: colors.success, fontWeight: '600' }}
                      >
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <div 
                          className="text-sm mb-1"
                          style={{ color: colors.textSecondary }}
                          dangerouslySetInnerHTML={{ 
                            __html: entry.question.replace(/<a[^>]*>/g, '').replace(/<\/a>/g, '') 
                          }} 
                        />
                        <div className="text-sm" style={{ color: colors.success }}>
                          → {entry.selectedAnswer}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          // Question Screen
          <>
            <div 
              className="p-8"
              style={{ 
                backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#FAFBFF',
                borderBottom: `1px solid ${colors.border}`
              }}
            >
              <div 
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-4 text-sm"
                style={{ 
                  backgroundColor: 'rgba(139, 92, 246, 0.2)', 
                  color: '#8B5CF6' 
                }}
              >
                Question {history.length}
              </div>
              <h2 className="mb-2" style={{ color: colors.text, fontWeight: '600' }}>
                <span dangerouslySetInnerHTML={{ __html: questionText }} />
              </h2>
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                Select the option that best describes the voter's situation
              </p>
            </div>

            <div className="p-8 space-y-3">
              {currentNode.answers?.map((ans, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(ans)}
                  className="group w-full text-left flex items-center gap-4 p-5 rounded-xl transition-all"
                  style={{ 
                    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FAFAFA',
                    border: `2px solid ${colors.border}`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = colors.success;
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(45, 211, 111, 0.1)' : 'rgba(26, 193, 102, 0.05)';
                    e.currentTarget.style.transform = 'scale(1.02)';
                    e.currentTarget.style.boxShadow = `0 4px 12px ${theme === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.08)'}`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = colors.border;
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FAFAFA';
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white transition-all"
                    style={{ backgroundColor: colors.primary }}
                  >
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className="flex-1" style={{ color: colors.text }}>{ans.text}</span>
                  <ChevronRight className="w-5 h-5 transition-transform" style={{ color: colors.textSecondary }} />
                </button>
              ))}
              
              {history.length > 1 && (
                <button
                  onClick={handleBack}
                  className="mt-6 flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all"
                  style={{ 
                    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F5F5F5',
                    color: colors.textSecondary,
                    border: `1px solid ${colors.border}`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#EBEBEB';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F5F5F5';
                  }}
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                  Previous Question
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Navigation footer (only show when not on terminal) */}
      {!isTerminalNode && (
        <div className="flex justify-between items-center">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all"
            style={{ 
              backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F5F5F5',
              color: colors.textSecondary,
              border: `1px solid ${colors.border}`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#EBEBEB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F5F5F5';
            }}
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
            {history.length <= 1 ? 'Back to State Selection' : 'Previous'}
          </button>

          <button
            onClick={handleRestart}
            className="px-6 py-3 rounded-lg transition-all"
            style={{ 
              backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F5F5F5',
              color: colors.textSecondary,
              border: `1px solid ${colors.border}`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#EBEBEB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F5F5F5';
            }}
          >
            Start Over
          </button>
        </div>
      )}
    </div>
  );
}