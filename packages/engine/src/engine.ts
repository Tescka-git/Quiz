/** Règles expérimentales d'une question isolée. Aucun effet d'environnement. */
namespace KuikuizEngine {
  interface QuestionSettings {
    /** Identifiants et paramètres déterministes ; transport et présentation restent dans les adaptateurs. */
    id: string;
    options: string[];
    durationMs: number;
    maxPoints: number;
    scoring: 'fixed' | 'speed';
  }
  type Position = [number, number];
  export type Question = QuestionSettings &
    ({ correctOption: string; correctOptions?: never; sequence?: never; acceptedTexts?: never; target?: never }
    | { correctOptions: string[]; correctOption?: never; sequence?: 'order' | 'pairs'; acceptedTexts?: never; target?: never }
    | { acceptedTexts: string[]; correctOption?: never; correctOptions?: never; sequence?: never; target?: never }
    | { target: Position; correctOption?: never; correctOptions?: never; sequence?: never; acceptedTexts?: never });
  type Selection = { option?: string; options?: string[]; text?: string; position?: Position };
  export type Answer = Selection & {
    playerId: string;
    submissionId: string;
    /** Fraction de justesse, enregistrée pour les nouveaux formats. */
    credit?: number;
    elapsedMs: number;
    points: number;
  };
  export interface State {
    question: Question;
    players: string[];
    phase: 'open' | 'paused' | 'closed';
    elapsedMs: number;
    /** Origine monotone fournie par l’hôte, remplacée lors de la récupération après arrêt. */
    lastNowMs: number;
    answers: Answer[];
  }
  export type Command = { type: 'pause' } | { type: 'resume' } | { type: 'close' } | { type: 'checkpoint' }
    | ({ type: 'answer'; playerId: string; submissionId: string } & Selection);
  /** Une acceptation décrit l’état retourné ; seul le stockage peut garantir sa durabilité. */
  export interface Result { state: State; status: string; answer?: Answer }

  function finite(value: number): boolean { return Number.isFinite(value) && value >= 0; }
  function validOptions(values: string[], allowed: string[]): boolean {
    return Array.isArray(values) && values.length > 0 && values.length <= allowed.length
      && values.every((id, index) => values.indexOf(id) === index && allowed.includes(id));
  }
  function normalizeAnswer(text: string): string {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s\-‐‑–—'’]+/g, ' ').trim();
  }
  function validPosition(value: Position): boolean {
    return Array.isArray(value) && value.length === 2 && value.every(n => finite(n) && n <= 1);
  }
  function validQuestion(question: Question): boolean {
    if(question.acceptedTexts !== undefined) return question.options.length === 0 && Array.isArray(question.acceptedTexts)
      && question.acceptedTexts.length > 0 && question.acceptedTexts.length <= 8
      && question.acceptedTexts.every(text => typeof text === 'string' && text.length <= 160 && normalizeAnswer(text).length > 0);
    if(question.target !== undefined) return question.options.length === 0 && validPosition(question.target);
    if(question.options.length < 2 || question.options.some((id,i)=>!id || question.options.indexOf(id)!==i)) return false;
    if(question.correctOptions === undefined) return question.sequence === undefined && question.options.includes(question.correctOption);
    return question.correctOption === undefined && question.options.length <= 8 && validOptions(question.correctOptions, question.options)
      && (question.sequence === undefined || ['order','pairs'].includes(question.sequence))
      && (question.sequence !== 'order' || question.correctOptions.length === question.options.length);
  }
  function copyQuestion(question: Question): Question {
    if(question.acceptedTexts) return { ...question, options: [], acceptedTexts: question.acceptedTexts.slice() };
    if(question.target) return { ...question, options: [], target: [question.target[0],question.target[1]] };
    return question.correctOptions
      ? { ...question, options: question.options.slice(), correctOptions: question.correctOptions.slice() }
      : { ...question, options: question.options.slice() };
  }
  function copyAnswer(answer: Answer): Answer {
    if(answer.position) return { ...answer, position: [answer.position[0],answer.position[1]] };
    return answer.options ? { ...answer, options: answer.options.slice() } : { ...answer };
  }
  function sameSelection(question: Question, stored: Answer, command: Selection): boolean {
    if(stored.text !== undefined) return stored.text === command.text;
    if(stored.position) return Boolean(command.position && validPosition(command.position)
      && stored.position[0]===command.position[0] && stored.position[1]===command.position[1]);
    if (!stored.options) return command.options === undefined && stored.option === command.option;
    return command.option === undefined && Array.isArray(command.options)
      && command.options.length === stored.options.length
      && (question.sequence
        ? command.options.every((id, index) => id === stored.options![index])
        : validOptions(command.options, stored.options));
  }
  function grade(question: Question, command: Selection): (Selection & { credit: number }) | undefined {
    if(question.acceptedTexts){
      if(typeof command.text!=='string'||command.text.length>160)return;
      const normalized=normalizeAnswer(command.text);
      if(!normalized)return;
      return {text:command.text,credit:Number(question.acceptedTexts.some(expected=>normalizeAnswer(expected)===normalized))};
    }
    if(question.target){
      if(!command.position||!validPosition(command.position))return;
      const [x,y]=command.position,[a,b]=question.target;
      const credit=1-4*((x-a)**2+(y-b)**2)**0.5;
      return {position:[x,y],credit:credit>0?credit:0};
    }
    if (!question.correctOptions) {
      if (command.options !== undefined || !question.options.includes(command.option!)) return;
      return { option: command.option!, credit: Number(command.option === question.correctOption) };
    }
    if (command.option !== undefined || !command.options || !validOptions(command.options, question.options)) return;
    if(question.sequence){
      if(command.options.length!==question.correctOptions.length)return;
      const options=command.options.slice();
      return { options, credit: Number(options.every((id,index)=>id===question.correctOptions![index])) };
    }
    const options = question.options.filter(id => command.options!.includes(id));
    const hits = options.filter(id => question.correctOptions!.includes(id)).length;
    const traps = question.options.length - question.correctOptions.length;
    const penalty = traps ? (options.length - hits) / traps : 0;
    const credit = hits / question.correctOptions.length - penalty;
    return { options, credit: credit > 0 ? credit : 0 };
  }
  export function create(question: Question, players: string[], nowMs: number): State {
    if (!question.id || !finite(nowMs) || !finite(question.durationMs) || question.durationMs === 0
      || !finite(question.maxPoints) || !['fixed', 'speed'].includes(question.scoring)
      || !validQuestion(question)
      || players.length === 0 || players.some((id) => !id)
      || players.some((id, i) => players.indexOf(id) !== i)) throw new Error('Invalid configuration');
    return { question: copyQuestion(question), players: players.slice(),
      phase: 'open', elapsedMs: 0, lastNowMs: nowMs, answers: [] };
  }
  /** Restaure le dernier point durable sans compter l'arrêt ni réutiliser l'ancienne horloge. */
  export function recover(input: State, nowMs: number): State {
    if (!finite(nowMs)) throw new Error('Invalid recovery time');
    return { ...input, question: copyQuestion(input.question),
      players: input.players.slice(), answers: input.answers.map(copyAnswer),
      phase: input.phase === 'closed' ? 'closed' : 'paused', lastNowMs: nowMs };
  }
  export function apply(input: State, command: Command, nowMs: number): Result {
    if (!finite(nowMs) || nowMs < input.lastNowMs) throw new Error('Invalid monotonic time');
    const elapsedMs = input.elapsedMs + (input.phase === 'open' ? nowMs - input.lastNowMs : 0);
    const state: State = { ...input, elapsedMs, lastNowMs: nowMs, answers: input.answers.slice() };
    if (command.type === 'checkpoint') return { state, status: 'checkpoint' };
    // Une retransmission identique retrouve son résultat même après clôture.
    if (command.type === 'answer') {
      const kinds=[command.option,command.options,command.text,command.position].filter(value=>value!==undefined);
      if(kinds.length!==1)return {state,status:'invalid-answer'};
      const previous = state.answers.find((a) => a.submissionId === command.submissionId);
      if (previous) return previous.playerId === command.playerId && sameSelection(state.question, previous, command)
        ? { state, status: 'duplicate', answer: copyAnswer(previous) } : { state, status: 'submission-conflict' };
    }
    if (command.type === 'close') { state.phase = 'closed'; return { state, status: 'closed' }; }
    if (command.type === 'pause') {
      if (state.phase !== 'open') return { state, status: 'invalid-phase' };
      state.phase = 'paused'; return { state, status: 'paused' };
    }
    if (command.type === 'resume') {
      if (state.phase !== 'paused') return { state, status: 'invalid-phase' };
      state.phase = 'open'; return { state, status: 'resumed' };
    }
    if (state.phase !== 'open') return { state, status: state.phase };
    // Convention expérimentale : l'échéance exacte appartient à la période expirée.
    if (elapsedMs >= state.question.durationMs) return { state, status: 'late' };
    if (!state.players.includes(command.playerId)) return { state, status: 'unknown-player' };
    const graded = grade(state.question, command);
    if (!command.submissionId || !graded) return { state, status: 'invalid-answer' };
    if (state.answers.some((a) => a.playerId === command.playerId)) return { state, status: 'already-answered' };
    const points = state.question.maxPoints * graded.credit * (state.question.scoring === 'speed'
      ? 1 - 0.7 * elapsedMs / state.question.durationMs : 1);
    const identity = { playerId: command.playerId, submissionId: command.submissionId };
    const answer: Answer = graded.option === undefined
      ? { ...identity, ...graded, elapsedMs, points }
      : { ...identity, option: graded.option, elapsedMs, points };
    state.answers.push(answer);
    return { state, status: 'accepted-in-memory', answer: copyAnswer(answer) };
  }
  export function ranking(state: State): { playerId: string; points: number; rank: number }[] {
    return cumulativeRanking([state]);
  }
  export function cumulativeRanking(states: State[]): { playerId: string; points: number; rank: number }[] {
    if (!states.length) return [];
    const entries = states[0].players.map((playerId) => ({ playerId,
      points: states.reduce((total, state) => total + (state.answers.find(a => a.playerId === playerId)?.points || 0), 0), rank: 0 }));
    entries.sort((a, b) => b.points - a.points || (a.playerId < b.playerId ? -1 : a.playerId > b.playerId ? 1 : 0));
    entries.forEach((entry, index) => { entry.rank = index > 0 && entry.points === entries[index - 1].points
      ? entries[index - 1].rank : index + 1; });
    return entries;
  }

  /** Trois questions isolées : les règles restent identiques sur tous les hôtes. */
  export interface QuizState { questions: Question[]; current: State; completed: State[] }
  export type QuizCommand = Command | { type: 'next' };
  export interface QuizResult { state: QuizState; status: string; answer?: Answer; questionId: string }
  export function createQuiz(questions: Question[], players: string[], nowMs: number): QuizState {
    if (!questions.length || questions.some((q, i) => questions.findIndex(other => other.id === q.id) !== i))
      throw new Error('Invalid quiz');
    const validated = questions.map(q => create(q, players, nowMs).question);
    return { questions: validated, current: create(validated[0], players, nowMs), completed: [] };
  }
  export function recoverQuiz(state: QuizState, nowMs: number): QuizState {
    return { ...state, current: recover(state.current, nowMs) };
  }
  export function applyQuiz(input: QuizState, command: QuizCommand, nowMs: number, questionId: string): QuizResult {
    if (questionId !== input.current.question.id)
      return { state: input, status: 'stale-question', questionId };
    if (command.type === 'next') {
      if (!finite(nowMs) || nowMs < input.current.lastNowMs) throw new Error('Invalid monotonic time');
      if (input.current.phase !== 'closed' || input.completed.length + 1 >= input.questions.length)
        return { state: input, status: 'invalid-phase', questionId };
      const completed = input.completed.concat([input.current]);
      return { state: { ...input, completed, current: create(input.questions[completed.length], input.current.players, nowMs) },
        status: 'next', questionId };
    }
    const result = apply(input.current, command, nowMs);
    // L'échéance est décidée par l'hôte, jamais par l'horloge du navigateur.
    if ((input.current.phase === 'open' || result.state.phase === 'open')
      && result.state.elapsedMs >= result.state.question.durationMs) result.state.phase = 'closed';
    // La liste initiale reste identique entre questions et malgré les déconnexions.
    // L'adaptateur persiste cette clôture avec la dernière réponse avant confirmation.
    if (result.status === 'accepted-in-memory'
      && result.state.players.every(id => result.state.answers.some(answer => answer.playerId === id)))
      result.state.phase = 'closed';
    return { ...result, state: { ...input, current: result.state }, questionId };
  }
  export function quizRanking(state: QuizState): { playerId: string; points: number; rank: number }[] {
    return cumulativeRanking(state.completed.concat([state.current]));
  }
}
