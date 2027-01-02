import { route, id, z, db, fail } from "./api.js";
import { requireDay } from "./course.js";
route(
  "quizzes",
  {
    dayId: id,
    answers: z.array(z.number().int().min(0).max(3)).max(50).optional(),
  },
  async ({ dayId, answers }, userId) => {
    await requireDay(dayId, userId);
    const { items, id: quizId } = await db.quiz.findUnique({
      where: { dayId },
    });
    if (!answers)
      return items.map(({ prompt, choices }) => ({ prompt, choices }));
    if (answers.length !== items.length) fail("Answer every question");
    const score = Math.round(
        (100 * items.filter((x, i) => x.correct === answers[i]).length) /
          items.length,
      ),
      passed = score >= 70;
    await db.quizAttempt.create({ data: { userId, quizId, score, passed } });
    return { items, passed, score };
  },
);
route("flashcards", null, async (_, userId) => {
  const cards = await db.flashcard.findMany({
    include: {
      flashcardreviewRows: {
        where: { userId },
        orderBy: { id: "desc" },
        take: 1,
      },
    },
  });
  return cards
    .filter(
      (x) =>
        !x.flashcardreviewRows.length ||
        x.flashcardreviewRows[0].due <= new Date(),
    )
    .sort(
      (a, b) =>
        b.flashcardreviewRows.length - a.flashcardreviewRows.length ||
        a.id - b.id,
    );
});
route(
  "flashcards/review",
  { cardId: id, grade: z.enum(["Again", "Hard", "Good", "Easy"]) },
  async ({ cardId, grade }, userId) => {
    if (!(await db.flashcard.findUnique({ where: { id: cardId } })))
      fail("Unknown card");
    const last = await db.flashcardReview.findFirst({
      where: { userId, cardId },
      orderBy: { id: "desc" },
    });
    if (last?.due > new Date()) fail("Card already scheduled");
    const base = Math.max(1, last?.interval || 1);
    const interval = Math.min(
      365,
      Math.round(
        { Again: 0, Hard: base * 1.2, Good: base * 2, Easy: base * 4 }[grade],
      ),
    );
    return db.flashcardReview.create({
      data: {
        userId,
        cardId,
        grade,
        interval,
        due: new Date(Date.now() + (interval * 86400000 || 600000)),
      },
    });
  },
);
