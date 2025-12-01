'use client';
import { useMemo, useState } from 'react';
import { useChatStore } from '@/lib/openkola-ai/store';
import { useWs } from '@/lib/openkola-ai/wsClient';
import { Button } from '@heroui/button';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { Divider } from '@heroui/divider';
import { Input } from '@heroui/input';

const SAMPLE_COURSES = [
  {
    courseId: 'lingala-a1',
    lessonId: 'negation-te',
    lessonTitle: 'Negation with "te"',
    level: 'A1',
    objective: "Form basic negation with 'te' in Lingala.",
    allowedLanguages: ['lingala'],
    vocab: ['te', 'nazali', 'kolinga'],
    grammar: ['Progressive nazali + ko-VERB', 'Postverbal "te"'],
    ragRefs: ['rag://lingala/negation'],
    step: 1, totalSteps: 3
  },
  {
    courseId: 'swahili-a1',
    lessonId: 'greetings-1',
    lessonTitle: 'Polite greetings',
    level: 'A1',
    objective: "Greet elders (Shikamoo/Marahaba) & present with 'nina-'.",
    allowedLanguages: ['swahili'],
    vocab: ['Shikamoo', 'Marahaba', 'Habari'],
    grammar: ['SM–TAM–V–(OM)–EXT–FV', 'Present: SM+na+V+a'],
    ragRefs: ['rag://swahili/greetings', 'rag://swahili/present-na'],
    step: 1, totalSteps: 5
  },
  {
    courseId: 'tshiluba-a0',
    lessonId: 'greetings-basic',
    lessonTitle: 'Basic Tshiluba greetings',
    level: 'A0',
    objective: "Learn common greetings: Moyo, Muoyo muyampe, Wa lala biyampe.",
    allowedLanguages: ['tshiluba'],
    vocab: ['Moyo', 'Muoyo muyampe', 'Wa lala biyampe'],
    grammar: ['Basic greetings structure', 'Time-based greetings'],
    ragRefs: ['rag://tshiluba/greetings'],
    step: 1, totalSteps: 4
  },
  {
    courseId: 'yoruba-a0',
    lessonId: 'greetings-diacritics',
    lessonTitle: 'Greetings with diacritics',
    level: 'A0',
    objective: 'Use proper tones/diacritics (Ẹ káàárọ̀, Ẹ káàsán, Ẹ káalẹ́).',
    allowedLanguages: ['yoruba'],
    vocab: ['Ẹ káàárọ̀', 'Ẹ káàsán', 'Ẹ káalẹ́'],
    grammar: ['Polite "Ẹ" vs casual', 'Tone awareness'],
    ragRefs: ['rag://yoruba/greetings'],
    step: 1, totalSteps: 4
  }
];

export default function CoursePanel() {
  const conv = useChatStore(s => s.getActive());
  const activeId = useChatStore(s => s.activeId);
  const attachCourseLocal = useChatStore(s => s.attachCourse);
  const detachCourseLocal = useChatStore(s => s.detachCourse);
  const { setCourseContext, clearCourse } = useWs(activeId);
  const [q, setQ] = useState('');

  const items = useMemo(() => {
    if (!q.trim()) return SAMPLE_COURSES;
    const s = q.toLowerCase();
    return SAMPLE_COURSES.filter(c => c.lessonTitle.toLowerCase().includes(s) || c.level.toLowerCase().includes(s));
  }, [q]);

  return (
    <div className="p-3 flex flex-col h-full">
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold">Courses</div>
        {conv?.courseContext ? (
          <Button size="sm" variant="flat" color="warning" onPress={() => { if (!activeId) return; detachCourseLocal(activeId); clearCourse(); }}>
            Detach
          </Button>
        ) : null}
      </div>
      <div className="h-2" />
      <Input size="sm" placeholder="Search courses…" value={q} onValueChange={setQ}/>
      <div className="h-2" />
      <div className="flex-1 overflow-auto space-y-3 pr-1">
        {items.map(course => (
          <Card key={`${course.courseId}_${course.lessonId}`}>
            <CardHeader className="pb-0 flex-col items-start">
              <div className="text-sm font-semibold">{course.lessonTitle}</div>
              <div className="text-xs text-default-500">{course.courseId} • {course.level}</div>
            </CardHeader>
            <CardBody className="gap-2">
              <div className="text-xs">{course.objective}</div>
              <Divider />
              <div className="text-xs"><b>Vocab:</b> {course.vocab.join(', ')}</div>
              <div className="text-xs"><b>Grammar:</b> {course.grammar.join(' • ')}</div>
              <div className="flex justify-end">
                <Button
                  size="sm"
                  color="primary"
                  onPress={() => {
                    if (!activeId) return;
                    // Convert course to CourseContext format
                    const courseContext = {
                      courseId: course.courseId,
                      title: course.lessonTitle,
                      targetLanguage: course.allowedLanguages[0] || 'unknown',
                      level: course.level,
                      description: course.objective,
                      instructor: 'OpenKola AI',
                      enrollmentCount: 0,
                      lessonId: course.lessonId,
                      vocab: course.vocab,
                      grammar: course.grammar,
                      ragRefs: course.ragRefs,
                      step: course.step,
                      totalSteps: course.totalSteps
                    };
                    attachCourseLocal(activeId, courseContext);
                    setCourseContext(courseContext);
                  }}
                >
                  Attach to chat
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}