/** Prototype pur d'une question orale. Les adaptateurs devront authentifier puis persister chaque transition. */
namespace KuikuizQuizBuzzer {
  type Phase = 'waiting' | 'armed' | 'speaking' | 'closed';
  type Turn = { playerId: string; submissionId: string };
  type Verdict = Turn & { correct: boolean };
  export type Command =
    | { type: 'arm'; clearExclusions?: boolean }
    | { type: 'buzz'; round: number; playerId: string; submissionId: string }
    | { type: 'judge'; submissionId: string; correct: boolean }
    | { type: 'unblock'; playerId: string }
    | { type: 'pause' }
    | { type: 'close' }
    | { type: 'checkpoint' };
  export interface State {
    question: KuikuizEngine.State;
    phase: Phase;
    round: number;
    turn: Turn | null;
    excluded: string[];
    verdicts: Verdict[];
  }
  export interface Result {
    state: State;
    status: string;
    answer?: KuikuizEngine.Answer;
  }
  export interface Quiz extends KuikuizEngine.QuizState {
    oralIds?: string[];
    oralTurn?: Omit<State,'question'>;
  }
  type QuizCommand = KuikuizEngine.QuizCommand | Command;

  function withTurn(quiz: Quiz, turn: State): Quiz {
    const oralTurn={phase:turn.phase,round:turn.round,turn:turn.turn,excluded:turn.excluded,verdicts:turn.verdicts};
    return {...quiz,current:turn.question,oralTurn};
  }

  export function enter(quiz: Quiz, nowMs: number, oralIds=quiz.oralIds): Quiz {
    const next={questions:quiz.questions,current:quiz.current,completed:quiz.completed};
    if(!oralIds?.length)return next;
    const tagged={...next,oralIds};
    return oralIds.includes(next.current.question.id)
      ?withTurn(tagged,create(next.current.question,next.current.players,nowMs)):tagged;
  }

  export function recoverQuiz(quiz: Quiz, nowMs: number): Quiz {
    return quiz.oralTurn?withTurn(quiz,recover({...quiz.oralTurn,question:quiz.current},nowMs))
      :KuikuizEngine.recoverQuiz(quiz,nowMs);
  }

  export function applyQuiz(quiz: Quiz, command: QuizCommand, nowMs: number, questionId: string): KuikuizEngine.QuizResult {
    if(questionId!==quiz.current.question.id)return {state:quiz,status:'stale-question',questionId};
    const oralCommand=['buzz','judge','arm','unblock'].includes(command.type);
    if(quiz.oralTurn&&command.type!=='next'){
      if(command.type==='answer')return {state:quiz,status:'wrong-question-type',questionId};
      const oral=apply({...quiz.oralTurn,question:quiz.current},command.type==='resume'?{type:'arm'}:command as Command,nowMs);
      return {...oral,state:withTurn(quiz,oral.state),questionId};
    }
    if(oralCommand)return {state:quiz,status:'wrong-question-type',questionId};
    const result=KuikuizEngine.applyQuiz(quiz,command as KuikuizEngine.QuizCommand,nowMs,questionId);
    return result.status==='next'?{...result,state:enter(result.state,nowMs)}:result;
  }

  export function view(quiz: Quiz, player: string | undefined, host: boolean, roster: {id:string;name:string}[], correction: string){
    if(!quiz.oralTurn)return null;
    const {round,phase,turn,excluded}=quiz.oralTurn;
    return {
      round,phase,obscured:!host&&round===0&&phase==='waiting',
      excluded:player!==undefined&&excluded.includes(player),
      speaker:turn?roster.find(p=>p.id===turn.playerId)?.name:null,
      ownTurn:Boolean(turn&&turn.playerId===player),canClear:host&&excluded.length>0,
      blockedPlayer:host&&excluded.length?roster.find(p=>p.id===excluded[0]):undefined,
      turnId:host?turn?.submissionId:undefined,
      correction:host&&phase==='speaking'||phase==='closed'?correction:undefined,
    };
  }

  export function create(question: KuikuizEngine.Question, players: string[], nowMs: number): State {
    const active = KuikuizEngine.create(question, players, nowMs);
    return {
      question: KuikuizEngine.apply(active, { type: 'pause' }, nowMs).state,
      phase: 'waiting', round: 0, turn: null, excluded: [], verdicts: [],
    };
  }

  export function recover(input: State, nowMs: number): State {
    return {
      ...input,
      question: KuikuizEngine.recover(input.question, nowMs),
      phase: input.phase === 'armed' ? 'waiting' : input.phase,
    };
  }

  export function apply(input: State, command: Command, nowMs: number): Result {
    const clock = KuikuizEngine.apply(input.question, { type: 'checkpoint' }, nowMs).state;
    const state = { ...input, question: clock };
    if (state.phase === 'armed' && clock.elapsedMs >= clock.question.durationMs) {
      state.question = KuikuizEngine.apply(clock, { type: 'close' }, nowMs).state;
      state.phase = 'closed';
    }

    switch (command.type) {
      case 'checkpoint':
        return { state, status: 'checkpoint' };
      case 'unblock': {
        if (state.phase !== 'waiting' && state.phase !== 'armed') return { state, status: 'invalid-phase' };
        if (!state.excluded.includes(command.playerId)) return { state, status: 'not-excluded' };
        return { state: { ...state, excluded: state.excluded.filter(id => id !== command.playerId) }, status: 'unblocked' };
      }
      case 'pause': {
        if (state.phase !== 'armed') return { state, status: 'invalid-phase' };
        const question = KuikuizEngine.apply(clock, { type: 'pause' }, nowMs).state;
        return { state: { ...state, question, phase: 'waiting' }, status: 'paused' };
      }
      case 'close': {
        const question = KuikuizEngine.apply(clock, { type: 'close' }, nowMs).state;
        return { state: { ...state, question, phase: 'closed', turn: null }, status: 'closed' };
      }
      case 'arm': {
        if (state.phase !== 'waiting') return { state, status: 'invalid-phase' };
        const excluded = command.clearExclusions ? [] : state.excluded;
        if (clock.players.every(player => excluded.includes(player))) return { state, status: 'no-eligible-player' };
        const question = KuikuizEngine.apply(clock, { type: 'resume' }, nowMs).state;
        return { state: { ...state, question, excluded, phase: 'armed', round: state.round + 1 }, status: 'armed' };
      }
      case 'buzz': {
        if (command.round !== state.round) return { state, status: 'stale-round' };
        if (!clock.players.includes(command.playerId)) return { state, status: 'unknown-player' };
        if (!command.submissionId || state.verdicts.some(v => v.submissionId === command.submissionId))
          return { state, status: 'invalid-submission' };
        if (state.turn?.submissionId === command.submissionId)
          return { state, status: state.turn.playerId === command.playerId ? 'duplicate-buzz' : 'invalid-submission' };
        if (state.phase !== 'armed') return { state, status: 'invalid-phase' };
        if (state.excluded.includes(command.playerId)) return { state, status: 'excluded' };
        const question = KuikuizEngine.apply(clock, { type: 'pause' }, nowMs).state;
        const turn = { playerId: command.playerId, submissionId: command.submissionId };
        return { state: { ...state, question, phase: 'speaking', turn }, status: 'speaker-selected' };
      }
      case 'judge': {
        const previous = state.verdicts.find(v => v.submissionId === command.submissionId);
        if (previous) {
          if (previous.correct !== command.correct) return { state, status: 'verdict-conflict' };
          return { state, status: 'duplicate-verdict', answer: clock.answers.find(a => a.submissionId === command.submissionId) };
        }
        if (state.phase !== 'speaking' || !state.turn || state.turn.submissionId !== command.submissionId)
          return { state, status: 'stale-turn' };
        const verdict = { ...state.turn, correct: command.correct };
        const verdicts = state.verdicts.concat(verdict);
        if (!command.correct) {
          // Une proposition jugée débloque la personne qui a échoué avant elle.
          return {
            state: { ...state, phase: 'waiting', turn: null, verdicts, excluded: [verdict.playerId] },
            status: 'incorrect',
          };
        }
        // Réutiliser le barème du quiz au temps figé, sur la même lecture d'horloge.
        const correctOption = clock.question.correctOption;
        if (correctOption === undefined) throw new Error('Unsupported oral question correction');
        const resumed = KuikuizEngine.apply(clock, { type: 'resume' }, nowMs).state;
        const awarded = KuikuizEngine.apply(resumed, {
          type: 'answer', playerId: verdict.playerId, submissionId: verdict.submissionId,
          option: correctOption,
        }, nowMs);
        if (!awarded.answer || awarded.status !== 'accepted-in-memory') throw new Error('Invalid buzzer award');
        const question = KuikuizEngine.apply(awarded.state, { type: 'close' }, nowMs).state;
        return {
          state: { ...state, question, phase: 'closed', turn: null, verdicts, excluded: [] },
          status: 'correct', answer: awarded.answer,
        };
      }
    }
  }
}
