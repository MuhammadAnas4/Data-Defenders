import React, {useEffect, useMemo, useRef, useState} from 'react';

const TOTAL_SQUARES = 100;
const BOARD_COLS = 10;

const EVENT_SQUARE_GROUPS = {
  green: [4, 9, 14, 18, 22, 27, 33, 38, 44, 49, 54, 60, 66, 72, 78, 84, 90, 96],
  yellow: [6, 12, 17, 24, 30, 36, 42, 47, 53, 58, 63, 69, 74, 80, 86, 92, 98],
  red: [8, 16, 20, 28, 34, 40, 46, 52, 57, 64, 70, 76, 82, 88, 94, 99],
};

const eventSquares = Object.entries(EVENT_SQUARE_GROUPS).reduce((map, [type, squares]) => {
  squares.forEach(square => {
    map[square] = type;
  });
  return map;
}, {});

const questionBank = {
  green: [
    {
      title: 'Compliance Win',
      prompt: 'You enabled MFA for all finance users.',
      options: [{label: 'Continue', delta: 1, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'You completed phishing simulation training with zero failures.',
      options: [{label: 'Continue', delta: 2, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'You moved customer records into an encrypted storage bucket.',
      options: [{label: 'Continue', delta: 1, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'You enforced device lock policy on every employee laptop.',
      options: [{label: 'Continue', delta: 1, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'Quarterly access review removed inactive privileged accounts.',
      options: [{label: 'Continue', delta: 2, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'You configured audit logs with 1-year retention and alerting.',
      options: [{label: 'Continue', delta: 1, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'A secure coding checklist is now mandatory for every release.',
      options: [{label: 'Continue', delta: 2, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'You enabled automatic secret scanning in the CI pipeline.',
      options: [{label: 'Continue', delta: 1, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'Vendor onboarding now includes security and privacy assessments.',
      options: [{label: 'Continue', delta: 1, success: true}],
    },
    {
      title: 'Compliance Win',
      prompt: 'You enforced least-privilege role templates for new hires.',
      options: [{label: 'Continue', delta: 2, success: true}],
    },
  ],
  yellow: [
    {
      title: 'Risk Scenario',
      prompt: 'A teammate asks for salary data over an unapproved chat tool.',
      options: [
        {label: 'Share quickly to avoid delay', delta: -1, success: false},
        {label: 'Use approved secure channel', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'USB drive found near workstations. What is best practice?',
      options: [
        {label: 'Plug in and check owner details', delta: -1, success: false},
        {label: 'Report to security without connecting', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'Shared folder has broad public read access by mistake.',
      options: [
        {label: 'Leave for weekly cleanup', delta: -1, success: false},
        {label: 'Restrict access and notify owner now', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'A contractor account still has active access after project closure.',
      options: [
        {label: 'Keep it for convenience', delta: -1, success: false},
        {label: 'Disable access and review audit trail', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'Team wants to store API keys in a shared spreadsheet.',
      options: [
        {label: 'Accept temporarily', delta: -1, success: false},
        {label: 'Use secret manager and rotate keys', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'Production bug requires urgent hotfix bypassing code review.',
      options: [
        {label: 'Deploy directly with no checks', delta: -1, success: false},
        {label: 'Use emergency path with peer review and logs', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'User requests account unlock after failing verification questions.',
      options: [
        {label: 'Unlock to reduce support queue', delta: -1, success: false},
        {label: 'Escalate identity verification process', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'A public cloud bucket is created without explicit ownership tags.',
      options: [
        {label: 'Leave and fix later', delta: -1, success: false},
        {label: 'Tag owner and enforce policy controls now', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'A teammate asks for your admin token to unblock testing.',
      options: [
        {label: 'Share token for quick progress', delta: -1, success: false},
        {label: 'Create temporary scoped access instead', delta: 1, success: true},
      ],
    },
    {
      title: 'Risk Scenario',
      prompt: 'Security patch is available but release team wants to delay it.',
      options: [
        {label: 'Wait until next sprint', delta: -1, success: false},
        {label: 'Schedule patch window this week', delta: 1, success: true},
      ],
    },
  ],
  red: [
    {
      title: 'Breach Incident',
      prompt: 'Sensitive email sent to the wrong recipient.',
      options: [
        {label: 'Wait to see if recipient responds', delta: -2, success: false},
        {label: 'Report immediately and start containment', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'Lost company phone with cached customer data.',
      options: [
        {label: 'Change password only', delta: -2, success: false},
        {label: 'Remote wipe and rotate credentials', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'Unknown login detected from unusual geography.',
      options: [
        {label: 'Ignore until user complains', delta: -2, success: false},
        {label: 'Revoke sessions and trigger incident response', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'Customer PII appears in an external bug screenshot.',
      options: [
        {label: 'Delete screenshot quietly', delta: -2, success: false},
        {label: 'Contain exposure and notify privacy team', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'Ransomware note appears on a shared file server.',
      options: [
        {label: 'Pay immediately to restore files', delta: -2, success: false},
        {label: 'Isolate host and activate incident plan', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'An endpoint starts exfiltrating data to unknown domains.',
      options: [
        {label: 'Monitor silently for now', delta: -2, success: false},
        {label: 'Block traffic and begin forensic capture', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'Source code repository access token is leaked in logs.',
      options: [
        {label: 'Rotate during next maintenance', delta: -2, success: false},
        {label: 'Revoke token immediately and audit access', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'Third-party provider confirms unauthorized access to your data.',
      options: [
        {label: 'Wait for full vendor report', delta: -2, success: false},
        {label: 'Initiate breach response and stakeholder comms', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'Database backup containing PII was exposed publicly.',
      options: [
        {label: 'Hide file and move on', delta: -2, success: false},
        {label: 'Remove exposure and start notification workflow', delta: 0, success: true},
      ],
    },
    {
      title: 'Breach Incident',
      prompt: 'Compromised admin account created several suspicious users.',
      options: [
        {label: 'Delete users only', delta: -2, success: false},
        {label: 'Disable account, purge sessions, investigate scope', delta: 0, success: true},
      ],
    },
  ],
};

const getBoardOrder = () => {
  const rows = [];
  let current = 1;
  while (current <= TOTAL_SQUARES) {
    const row = [];
    for (let i = 0; i < BOARD_COLS && current <= TOTAL_SQUARES; i += 1) {
      row.push(current);
      current += 1;
    }
    rows.push(rows.length % 2 === 0 ? row.reverse() : row);
  }
  return rows.reverse().flat();
};

const clampPosition = value => {
  if (value < 1) return 1;
  if (value > TOTAL_SQUARES) return TOTAL_SQUARES;
  return value;
};

export default function App() {
  const boardOrder = useMemo(() => getBoardOrder(), []);
  const allScenarios = useMemo(
    () =>
      ['green', 'yellow', 'red'].flatMap(type =>
        questionBank[type].map(question => ({...question, type})),
      ),
    [],
  );
  const [position, setPosition] = useState(1);
  const [diceValue, setDiceValue] = useState('-');
  const [status, setStatus] = useState('Roll dice to begin the breach escape challenge.');
  const [pendingEvent, setPendingEvent] = useState(null);
  const [complianceScore, setComplianceScore] = useState(0);
  const [won, setWon] = useState(false);
  const [lastQuestionIndexByType, setLastQuestionIndexByType] = useState({});
  const [scenarioTourMode, setScenarioTourMode] = useState(false);
  const [scenarioCursor, setScenarioCursor] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [isDiceLanding, setIsDiceLanding] = useState(false);
  const [tokenMotion, setTokenMotion] = useState('');
  const rollTimeoutRef = useRef(null);
  const rollTickerRef = useRef(null);
  const diceLandingTimeoutRef = useRef(null);
  const moveIntervalRef = useRef(null);
  const motionTimeoutRef = useRef(null);

  const progress = Math.round((position / TOTAL_SQUARES) * 100);

  const pickRandomQuestion = type => {
    const pool = questionBank[type];
    if (!pool || pool.length === 0) return null;
    let index = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && lastQuestionIndexByType[type] === index) {
      index = (index + 1) % pool.length;
    }
    setLastQuestionIndexByType(prev => ({...prev, [type]: index}));
    return pool[index];
  };

  useEffect(() => {
    return () => {
      if (rollTimeoutRef.current) {
        clearTimeout(rollTimeoutRef.current);
      }
      if (rollTickerRef.current) {
        clearInterval(rollTickerRef.current);
      }
      if (diceLandingTimeoutRef.current) {
        clearTimeout(diceLandingTimeoutRef.current);
      }
      if (moveIntervalRef.current) {
        clearInterval(moveIntervalRef.current);
      }
      if (motionTimeoutRef.current) {
        clearTimeout(motionTimeoutRef.current);
      }
    };
  }, []);

  const animateMoveTo = (start, end, motionType, onDone) => {
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
      moveIntervalRef.current = null;
    }
    if (motionTimeoutRef.current) {
      clearTimeout(motionTimeoutRef.current);
      motionTimeoutRef.current = null;
    }

    if (start === end) {
      setIsMoving(false);
      setTokenMotion('');
      onDone();
      return;
    }

    const direction = end > start ? 1 : -1;
    let current = start;
    setIsMoving(true);
    setTokenMotion(motionType);

    moveIntervalRef.current = setInterval(() => {
      current += direction;
      setPosition(current);

      if (current === end) {
        clearInterval(moveIntervalRef.current);
        moveIntervalRef.current = null;
        motionTimeoutRef.current = setTimeout(() => {
          setIsMoving(false);
          setTokenMotion('');
          onDone();
        }, 180);
      }
    }, 160);
  };

  const onRollDice = () => {
    if (pendingEvent || won || isRolling || isMoving) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    setIsRolling(true);
    setIsDiceLanding(false);
    setDiceValue(Math.floor(Math.random() * 6) + 1);
    setStatus('Rolling the dice...');

    rollTickerRef.current = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
    }, 90);

    rollTimeoutRef.current = setTimeout(() => {
      if (rollTickerRef.current) {
        clearInterval(rollTickerRef.current);
        rollTickerRef.current = null;
      }
      const startPosition = position;
      let next = clampPosition(startPosition + roll);
      const isTourPending = scenarioTourMode && scenarioCursor < allScenarios.length;
      if (isTourPending && next >= TOTAL_SQUARES) {
        next = TOTAL_SQUARES - 1;
      }
      setDiceValue(roll);
      setIsRolling(false);
      setIsDiceLanding(true);
      diceLandingTimeoutRef.current = setTimeout(() => {
        setIsDiceLanding(false);
      }, 240);

      animateMoveTo(startPosition, next, 'jump', () => {
        if (isTourPending) {
          const scenario = allScenarios[scenarioCursor];
          setPendingEvent({...scenario, square: next});
          setScenarioCursor(prev => prev + 1);
          setStatus(
            `You rolled ${roll}. Scenario ${scenarioCursor + 1}/${allScenarios.length} unlocked.`,
          );
          return;
        }

        const eventType = eventSquares[next];
        if (eventType) {
          const question = pickRandomQuestion(eventType);
          setPendingEvent({...question, type: eventType, square: next});
          setStatus(`You rolled ${roll}. Landed on square ${next}.`);
          return;
        }

        if (next >= TOTAL_SQUARES) {
          setWon(true);
          setStatus(`You rolled ${roll}. Mission complete! You escaped the breach board.`);
          return;
        }

        setStatus(`You rolled ${roll}. Move to square ${next}.`);
      });
    }, 900);
  };

  const onSelectEventOption = option => {
    if (!pendingEvent) return;
    const currentPosition = position;
    const nextPosition = clampPosition(currentPosition + option.delta);
    setComplianceScore(prev => prev + (option.success ? 1 : -1));
    setPendingEvent(null);

    const motionType = option.delta < 0 ? 'fall' : option.delta > 0 ? 'jump' : '';
    animateMoveTo(currentPosition, nextPosition, motionType, () => {
      if (nextPosition >= TOTAL_SQUARES) {
        setWon(true);
        setStatus('Great response. You reached the finish and escaped the breach!');
        return;
      }

      const direction = option.delta > 0 ? `+${option.delta}` : option.delta;
      setStatus(
        option.delta === 0
          ? 'Good decision. Position unchanged.'
          : `Decision applied (${direction}). You are now on square ${nextPosition}.`,
      );
    });
  };

  const onReset = () => {
    if (rollTimeoutRef.current) {
      clearTimeout(rollTimeoutRef.current);
      rollTimeoutRef.current = null;
    }
    if (rollTickerRef.current) {
      clearInterval(rollTickerRef.current);
      rollTickerRef.current = null;
    }
    if (diceLandingTimeoutRef.current) {
      clearTimeout(diceLandingTimeoutRef.current);
      diceLandingTimeoutRef.current = null;
    }
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
      moveIntervalRef.current = null;
    }
    if (motionTimeoutRef.current) {
      clearTimeout(motionTimeoutRef.current);
      motionTimeoutRef.current = null;
    }
    setPosition(1);
    setDiceValue('-');
    setStatus('Game reset. Roll dice to begin again.');
    setPendingEvent(null);
    setComplianceScore(0);
    setWon(false);
    setScenarioCursor(0);
    setIsRolling(false);
    setIsMoving(false);
    setIsDiceLanding(false);
    setTokenMotion('');
  };

  return (
    <main className="page">
      <header className="hero glassHero">
        <span className="heroBadge">Interactive Training Game</span>
        <h1>DATA DEFENDERS</h1>
        <p>THE BREACH ESCAPE</p>
        <div className="legend">
          <span className="pill green">Compliance</span>
          <span className="pill yellow">Risk</span>
          <span className="pill red">Breach</span>
        </div>
      </header>

      <section className="layout">
        <section className="gameCard boardSection">
          <div className="sectionHeader">
            <h2>Game Board</h2>
            <span className="metaTag">Squares {TOTAL_SQUARES}</span>
          </div>
          <div className="board">
            {boardOrder.map(square => {
              const eventType = eventSquares[square];
              const typeClass = eventType ? `cell-${eventType}` : '';
              const isPlayer = square === position;
              return (
                <div key={square} className={`cell ${typeClass} ${isPlayer ? 'isPlayer' : ''}`}>
                  <span className="cellNumber">{square}</span>
                  {isPlayer ? (
                    <span className={`token ${tokenMotion ? `token-${tokenMotion}` : ''}`}>YOU</span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className="gameCard controlSection">
          <div className="sectionHeader">
            <h2>Control Panel</h2>
            <span className="metaTag">Web Play</span>
          </div>

          <div className="statsRow">
            <div className="statBox">
              <p>Dice</p>
              <div className={`diceVisual ${isRolling ? 'rolling' : ''} ${isDiceLanding ? 'landed' : ''}`}>
                <strong>{diceValue}</strong>
              </div>
            </div>
            <div className="statBox">
              <p>Position</p>
              <strong>{position}</strong>
            </div>
            <div className="statBox">
              <p>Compliance</p>
              <strong>{complianceScore}</strong>
            </div>
          </div>

          <p className="status">{status}</p>
          <div className="modeRow">
            <label className="modeToggle">
              <input
                type="checkbox"
                checked={scenarioTourMode}
                onChange={e => setScenarioTourMode(e.target.checked)}
              />
              <span>Scenario Tour Mode (every-roll scenarios)</span>
            </label>
            <span className="modeInfo">
              {scenarioCursor}/{allScenarios.length}
            </span>
          </div>
          <div className="progressWrap">
            <div className="progressLabelRow">
              <span>Board Progress</span>
              <strong>{progress}%</strong>
            </div>
            <div className="progressBar">
              <div className="progressFill" style={{width: `${progress}%`}} />
            </div>
          </div>

          <div className="actions">
            <button
              onClick={onRollDice}
              className="primaryBtn"
              disabled={Boolean(pendingEvent) || won || isRolling || isMoving}>
              {isRolling ? 'Rolling...' : isMoving ? 'Moving...' : 'Roll Dice'}
            </button>
            <button onClick={onReset} className="ghostBtn">
              Reset
            </button>
          </div>
        </section>
      </section>

      {pendingEvent ? (
        <div className="eventOverlay">
          <div className={`eventModal event-${pendingEvent.type}`}>
            <h3>{pendingEvent.title}</h3>
            <p>{pendingEvent.prompt}</p>
            <div className="eventActions">
              {pendingEvent.options.map(option => (
                <button
                  key={option.label}
                  onClick={() => onSelectEventOption(option)}
                  className="secondaryBtn">
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
