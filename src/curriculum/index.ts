import type { Lesson, Module } from '../data/types';
import type { Progress } from '../services/storage';
import { module01 } from './module-01';
import { module02 } from './module-02';
import { module03 } from './module-03';
import { module04 } from './module-04';
import { module05 } from './module-05';
import { module06 } from './module-06';
import { module07 } from './module-07';
import { module08 } from './module-08';
import { module09 } from './module-09';
import { module10 } from './module-10';
import { module11 } from './module-11';
import { module12 } from './module-12';

export const modules: Module[] = [module01, module02, module03, module04, module05, module06, module07, module08, module09, module10, module11, module12].sort((a, b) => a.number - b.number);

export const getModule = (id: string) => modules.find((m) => m.id === id);
export const allLessons: { module: Module; lesson: Lesson }[] = modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));
export const getLesson = (moduleId: string, lessonId: string) => {
  const module = getModule(moduleId);
  const lesson = module?.lessons.find((l) => l.id === lessonId);
  return module && lesson ? { module, lesson } : undefined;
};

export interface ModuleStatus {
  lessonsDone: number;
  lessonsTotal: number;
  quizBest: number | null;
  quizPassed: boolean;
  /** 0..1 blend of lessons and assessment. */
  fraction: number;
  complete: boolean;
}

/** A module is complete when every lesson is finished AND the assessment is passed (module.passMark). */
export function moduleStatus(p: Progress, m: Module): ModuleStatus {
  const lessonsDone = m.lessons.filter((l) => p.lessons[l.id]?.done).length;
  const q = p.quizzes[m.id];
  const lessonsTotal = m.lessons.length;
  const quizPassed = !!q?.passed;
  const fraction = (lessonsDone + (quizPassed ? 1 : 0)) / (lessonsTotal + 1);
  return { lessonsDone, lessonsTotal, quizBest: q ? q.best : null, quizPassed, fraction, complete: lessonsDone === lessonsTotal && quizPassed };
}

/** The first unfinished lesson in curriculum order, or the first unpassed assessment. */
export function nextStep(p: Progress): { kind: 'lesson'; module: Module; lesson: Lesson } | { kind: 'assessment'; module: Module } | null {
  for (const m of modules) {
    const lesson = m.lessons.find((l) => !p.lessons[l.id]?.done);
    if (lesson) return { kind: 'lesson', module: m, lesson };
    if (!p.quizzes[m.id]?.passed) return { kind: 'assessment', module: m };
  }
  return null;
}

export function overallProgress(p: Progress): { lessonsDone: number; lessonsTotal: number; modulesDone: number; fraction: number } {
  const lessonsTotal = allLessons.length;
  const lessonsDone = allLessons.filter((x) => p.lessons[x.lesson.id]?.done).length;
  const modulesDone = modules.filter((m) => moduleStatus(p, m).complete).length;
  const parts = modules.reduce((a, m) => a + m.lessons.length + 1, 0);
  const done = modules.reduce((a, m) => a + moduleStatus(p, m).fraction * (m.lessons.length + 1), 0);
  return { lessonsDone, lessonsTotal, modulesDone, fraction: parts ? done / parts : 0 };
}
