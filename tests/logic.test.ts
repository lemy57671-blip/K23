import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { scenarios } from '../src/data/scenarios.ts'
import { approaches, directionFor, finishRoad, garagePosition, gates, laneOffset } from '../src/features/ai-drive/course.ts'
import { coinsPerReward, drawRound, driveReducer, initialRun, knowledgeScore, type Lane, type Run } from '../src/features/ai-drive/game.ts'
import { driveQuestions, lessons, topics, type TopicId } from '../src/features/ai-drive/questions.ts'
import { MAX_DRIVE_SCORE, POINTS_PER_CORRECT_ANSWER, QUESTIONS_PER_RUN } from '../src/features/ai-drive/config.ts'

test('AI Drive bank contains eight unique situations per topic, with choices and real lesson IDs', () => {
  assert.equal(driveQuestions.length, 48)
  assert.equal(new Set(driveQuestions.map(({ id }) => id)).size, 48)
  assert.equal(new Set(driveQuestions.map(({ prompt }) => prompt.toLowerCase())).size, 48)
  for (const topic of topics) assert.equal(driveQuestions.filter(({ topic: id }) => id === topic.id).length, 8)
  for (const question of driveQuestions) {
    assert.equal(new Set(question.options.map(({ label }) => label)).size, 3)
    assert.equal(question.options.filter(({ id }) => id === question.best).length, 1)
    assert.ok(question.takeaway.trim())
    assert.ok(question.options.every((option) => option.reason.trim().length > 8))
    assert.equal(new Set(question.options.map(({ reason }) => reason)).size, 3)
    assert.ok(question.options.every(({ text, label }) => text.trim() && label.length <= 34))
    const lesson = lessons[question.lessonId]
    assert.ok(lesson && lesson.to.startsWith('/'))
    assert.equal(question.sourceReference, lesson.sourceReference)
    const [file, line] = question.sourceReference.split('#L')
    assert.ok(readFileSync(new URL('../' + file, import.meta.url), 'utf8').split(/\r?\n/)[Number(line) - 1]?.trim(), question.id)
    if (lesson.to.includes('/tinh-huong/')) assert.ok(scenarios.some(({ id }) => lesson.to.endsWith('/' + id)), question.id)
  }
})

test('320 rounds select five distinct topics and rotate all six omissions with shuffled lanes', () => {
  let seed = 52343
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32
  let omittedInCycle: TopicId[] = []
  let lastOmitted: TopicId | undefined
  const lanesByQuestion = new Map(driveQuestions.map(({ id }) => [id, new Set<number>()]))
  let previous: string[] = []
  for (let i = 0; i < 320; i++) {
    const round = drawRound(random, previous, omittedInCycle)
    assert.equal(round.length, QUESTIONS_PER_RUN)
    assert.equal(new Set(round.map(({ id }) => id)).size, QUESTIONS_PER_RUN)
    assert.ok(round.every(({ id }) => !previous.includes(id)))
    const counts = topics.map(({ id }) => round.filter(({ topic }) => id === topic).length)
    assert.deepEqual(counts.toSorted(), [0, 1, 1, 1, 1, 1])
    const omitted = topics[counts.indexOf(0)].id
    assert.notEqual(omitted, lastOmitted)
    assert.ok(!omittedInCycle.includes(omitted))
    lastOmitted = omitted
    omittedInCycle.push(omitted)
    if (omittedInCycle.length === topics.length) omittedInCycle = []
    for (const question of round) {
      assert.deepEqual(question.exits.map(({ id }) => id).sort(), question.options.map(({ id }) => id).sort())
      lanesByQuestion.get(question.id)?.add(question.exits.findIndex(({ id }) => id === question.best))
    }
    previous = round.map(({ id }) => id)
  }
  assert.ok([...lanesByQuestion.values()].every((lanes) => lanes.size === 3))
})

const tick = (run: Run) => driveReducer(run, { type: 'advance', id: run.id, phase: run.phase, index: run.index })

function play(pattern: (index: number) => boolean) {
  let run = driveReducer(initialRun, { type: 'start', id: 1, questions: drawRound(() => .37) })
  assert.equal(driveReducer(run, { type: 'choose', lane: 0 }), run)
  run = tick(run)
  let earned = 0
  for (let index = 0; index < QUESTIONS_PER_RUN; index++) {
    run = tick(tick(run))
    const question = run.questions[index]
    assert.equal(run.phase, 'decision')
    assert.equal(run.index, index)
    const lane = question.exits.findIndex(({ id }) => (id === question.best) === pattern(index)) as Lane
    const paused = driveReducer(run, { type: 'pause' })
    assert.equal(driveReducer(paused, { type: 'choose', lane }), paused)
    run = driveReducer(run, { type: 'choose', lane: ((lane + 1) % 3) as Lane })
    assert.equal(run.phase, 'steering')
    run = driveReducer(run, { type: 'choose', lane })
    assert.equal(run.picks.length, index)
    assert.equal(run.selected, lane)
    assert.equal(driveReducer(run, { type: 'choose', lane }), run)
    run = tick(tick(run))
    assert.equal(run.phase, 'branch')
    assert.equal(run.picks.length, index + 1)
    assert.equal(run.picks[index].lane, lane)
    earned += pattern(index) ? POINTS_PER_CORRECT_ANSWER : 0
    assert.equal(knowledgeScore(run.questions, run.picks).points, earned)
    for (let coin = 1; coin <= coinsPerReward; coin++) {
      const collect = { type: 'collect', id: run.id, index, coin } as const
      const updated = driveReducer(run, collect)
      assert.equal(updated.coins - run.coins, pattern(index) ? 1 : 0)
      assert.equal(driveReducer(updated, collect), updated)
      assert.equal(knowledgeScore(updated.questions, updated.picks).points, earned)
      run = updated
    }
    run = tick(run)
    assert.equal(run.phase, 'feedback')
    assert.equal(run.learned, index + Number(pattern(index)))
    run = driveReducer(run, { type: 'continue' })
    assert.equal(run.learned, index + 1)
    assert.equal(driveReducer(run, { type: 'continue' }), run)
    if (run.phase === 'rescuing') {
      const resumed = index % 2 === 0 ? tick(run) : driveReducer(run, { type: 'skip-rescue' })
      assert.equal(resumed.coins, run.coins)
      assert.equal(resumed.picks, run.picks)
      assert.equal(resumed.phase, 'merging')
      run = resumed
    }
    run = tick(run)
    assert.equal(run.phase, index + 1 === QUESTIONS_PER_RUN ? 'finishing' : 'driving')
  }
  return tick(run)
}

test('five completed stations produce the exact score and percentage for every total', () => {
  assert.equal(MAX_DRIVE_SCORE, 500)
  for (let correct = 0; correct <= QUESTIONS_PER_RUN; correct++) {
    const result = play((index) => index < correct)
    assert.equal(result.phase, 'results')
    assert.equal(result.learned, QUESTIONS_PER_RUN)
    assert.deepEqual(knowledgeScore(result.questions, result.picks), {
      correct, total: QUESTIONS_PER_RUN, percent: correct * 20, points: correct * POINTS_PER_CORRECT_ANSWER,
    })
    assert.equal(result.coins, correct * coinsPerReward)
  }
  const mixed = play((i) => i % 2 === 0)
  assert.equal(knowledgeScore(mixed.questions, mixed.picks).points, 300)
})

test('first valid decisions alone count and stale animation callbacks cannot advance a new run', () => {
  const game = play(() => false)
  const question = game.questions[0]
  const revised = { questionId: question.id, choiceId: question.best, lane: 2 as const }
  assert.equal(knowledgeScore(game.questions, [...game.picks, revised]).correct, 0)
  assert.equal(knowledgeScore(game.questions, [revised, ...game.picks]).correct, 1)
  const fresh = driveReducer(game, { type: 'start', id: 2, questions: drawRound(() => .21) })
  assert.deepEqual(fresh.picks, [])
  assert.equal(fresh.learned, 0)
  assert.equal(fresh.coins, 0)
  assert.equal(fresh.selected, undefined)
  assert.equal(driveReducer(fresh, { type: 'advance', id: 1, phase: 'starting', index: 0 }), fresh)
  assert.equal(driveReducer(fresh, { type: 'exit' }).phase, 'intro')
})

test('a short list cannot start a round', () => {
  const questions = drawRound().slice(0, QUESTIONS_PER_RUN - 1)
  assert.equal(driveReducer(initialRun, { type: 'start', id: 1, questions }), initialRun)
})

test('approach, branches, recovery and finish join with continuous position and direction', () => {
  assert.equal(gates.length, QUESTIONS_PER_RUN)
  type Curve = (typeof approaches)[number]['road']
  function joins(a: Curve, b: Curve) {
    assert.ok(a.getPointAt(1).distanceTo(b.getPointAt(0)) < .00001)
    assert.ok(a.getTangentAt(1).dot(b.getTangentAt(0)) > .99999)
  }
  assert.equal(approaches[0].road.getPointAt(0).distanceTo(garagePosition), 0)
  for (const [index, approach] of approaches.entries()) {
    joins(approach.road, approach.brake)
    joins(approach.brake, gates[index].runway)
    for (const lane of [0, 1, 2] as const) {
      const gate = gates[index].exits[lane]
      const onLane = gates[index].runway.getPointAt(1)
      onLane.x += laneOffset(lane)
      assert.ok(onLane.distanceTo(gate.out.getPointAt(0)) < .00001)
      for (const correct of [true, false]) {
        const exit = directionFor(index, lane, correct)
        joins(exit.out, exit.action)
        if (!correct) {
          joins(exit.action, gate.lift)
          joins(gate.lift, exit.merge)
        } else joins(exit.action, exit.merge)
        joins(exit.merge, approaches[index + 1]?.road ?? finishRoad)
        assert.ok(exit.merge.getPointAt(1).distanceTo(gates[index].join) < .00001)
      }
    }
  }
})

