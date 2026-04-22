import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  real,
  timestamp,
  jsonb,
  boolean,
  pgEnum,
} from 'drizzle-orm/pg-core';

// Enums
export const gameResultEnum = pgEnum('game_result', [
  '1-0',
  '0-1',
  '1/2-1/2',
  '*',
]);
export const timeControlEnum = pgEnum('time_control', [
  'bullet',
  'blitz',
  'rapid',
]);
export const gameTypeEnum = pgEnum('game_type', ['pvp', 'pvc', 'training']);
export const gameStatusEnum = pgEnum('game_status', [
  'waiting',
  'active',
  'completed',
  'aborted',
]);
export const techniqueCategoryEnum = pgEnum('technique_category', [
  'opening',
  'midgame',
  'endgame',
  'tactical',
]);
export const puzzleStatusEnum = pgEnum('puzzle_status', [
  'pending',
  'completed',
  'dismissed',
]);
export const friendshipStatusEnum = pgEnum('friendship_status', [
  'pending',
  'accepted',
  'declined',
]);
export const notificationTypeEnum = pgEnum('notification_type', [
  'challenge',
  'practice_reminder',
  'friend_request',
  'game_invite',
]);

// Users
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  googleId: varchar('google_id', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Ratings
export const ratings = pgTable('ratings', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  timeControl: timeControlEnum('time_control').notNull(),
  rating: real('rating').notNull().default(800),
  rd: real('rd').notNull().default(350),
  gamesPlayed: integer('games_played').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Games
export const games = pgTable('games', {
  id: uuid('id').defaultRandom().primaryKey(),
  whiteId: uuid('white_id')
    .notNull()
    .references(() => users.id),
  blackId: uuid('black_id').references(() => users.id),
  pgn: text('pgn'),
  moves: text('moves').array(),
  result: gameResultEnum('result').default('*'),
  timeControl: timeControlEnum('time_control').notNull(),
  gameType: gameTypeEnum('game_type').notNull(),
  gameStatus: gameStatusEnum('game_status').notNull().default('waiting'),
  openingEco: varchar('opening_eco', { length: 10 }),
  startingFen: text('starting_fen'),
  whiteTimeMs: integer('white_time_ms').notNull().default(300000),
  blackTimeMs: integer('black_time_ms').notNull().default(300000),
  increment: integer('increment').notNull().default(0),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  endedAt: timestamp('ended_at'),
});

// Matchmaking Queue
export const matchmakingQueue = pgTable('matchmaking_queue', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  timeControl: timeControlEnum('time_control').notNull(),
  rating: real('rating').notNull().default(800),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Game Analysis
export const gameAnalysis = pgTable('game_analysis', {
  id: uuid('id').defaultRandom().primaryKey(),
  gameId: uuid('game_id')
    .notNull()
    .references(() => games.id),
  engineDepth: integer('engine_depth').notNull().default(20),
  accuracyWhite: real('accuracy_white'),
  accuracyBlack: real('accuracy_black'),
  keyMoments: jsonb('key_moments'),
  fullAnalysis: jsonb('full_analysis'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Techniques
export const techniques = pgTable('techniques', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  category: techniqueCategoryEnum('category').notNull(),
  difficulty: integer('difficulty').notNull().default(1),
  description: text('description').notNull(),
  lessonContent: jsonb('lesson_content'),
  positions: jsonb('positions'),
  ecoCodes: text('eco_codes').array(),
});

// Training Progress
export const trainingProgress = pgTable('training_progress', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  techniqueId: uuid('technique_id')
    .notNull()
    .references(() => techniques.id),
  currentDifficulty: integer('current_difficulty').notNull().default(1),
  gamesPlayed: integer('games_played').notNull().default(0),
  score: real('score').notNull().default(0),
  lastPlayedAt: timestamp('last_played_at'),
});

// Training Games
export const trainingGames = pgTable('training_games', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  techniqueId: uuid('technique_id')
    .notNull()
    .references(() => techniques.id),
  startingFen: text('starting_fen').notNull(),
  pgn: text('pgn'),
  moves: text('moves').array(),
  result: gameResultEnum('result').default('*'),
  analysis: jsonb('analysis'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Practice Queue
export const practiceQueue = pgTable('practice_queue', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  puzzleData: jsonb('puzzle_data').notNull(),
  sourceGameId: uuid('source_game_id').references(() => games.id),
  techniqueId: uuid('technique_id').references(() => techniques.id),
  status: puzzleStatusEnum('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Friendships
export const friendships = pgTable('friendships', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  friendId: uuid('friend_id')
    .notNull()
    .references(() => users.id),
  status: friendshipStatusEnum('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Notifications
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  type: notificationTypeEnum('notification_type').notNull(),
  data: jsonb('data'),
  read: boolean('read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
