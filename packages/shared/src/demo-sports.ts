import { offsetClubDay } from './padel-availability';
import type { SportsState } from './sports';
export function createDemoSports(day: string): SportsState {
  const sports: SportsState = {
    enrollments: [],
    workouts: [],
    routines: [
      {
        id: 'fuerza-semana3',
        personId: 'member-demo',
        title: 'Semana 3 · Fuerza',
        coach: 'Prof. Diego Ramos',
        frequency: '2 días por semana',
        days: [
          {
            id: 'A',
            name: 'Día A',
            exercises: [
              {
                id: 'sentadilla',
                name: 'Sentadilla trasera',
                sets: 4,
                reps: 6,
                previousKg: 100,
              },
              {
                id: 'banca',
                name: 'Press de banca',
                sets: 4,
                reps: 8,
                previousKg: 75,
              },
              {
                id: 'peso-muerto',
                name: 'Peso muerto rumano',
                sets: 3,
                reps: 8,
                previousKg: 80,
              },
              {
                id: 'dominadas',
                name: 'Dominadas',
                sets: 3,
                reps: 8,
                previousKg: 0,
              },
            ],
          },
          {
            id: 'B',
            name: 'Día B',
            exercises: [
              {
                id: 'zancadas',
                name: 'Zancadas',
                sets: 3,
                reps: 10,
                previousKg: 20,
              },
              {
                id: 'remo',
                name: 'Remo con barra',
                sets: 4,
                reps: 8,
                previousKg: 50,
              },
              {
                id: 'press',
                name: 'Press militar',
                sets: 3,
                reps: 8,
                previousKg: 35,
              },
            ],
          },
        ],
      },
    ],
  };
  const routine = sports.routines[0]!;
  return {
    ...sports,
    workouts: routine.days.map((training, index) => ({
      id: 'workout-history-' + training.id,
      personId: routine.personId,
      routineId: routine.id,
      dayId: training.id,
      startedAt: offsetClubDay(day, index === 0 ? -7 : -4) + 'T18:00:00-03:00',
      finishedAt: offsetClubDay(day, index === 0 ? -7 : -4) + 'T19:00:00-03:00',
      trackWeights: true,
      nextSetId: 1,
      exercises: training.exercises.map((e) => ({
        id: e.id,
        sets: Array.from({ length: e.sets }, (_, i) => ({
          id: e.id + '-history-' + i,
          kg: String(e.previousKg),
          reps: String(e.reps),
          kgRecorded: true,
          repsRecorded: true,
          done: true,
        })),
      })),
    })),
  };
}
