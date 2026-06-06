import { create } from 'zustand';
import toast from 'react-hot-toast';
import { supabase, isSupabaseConfigured } from '../supabaseClient';

// Real-World Seed Mock Data for Math Literacy Course — 5 Modules (Russian only)
const DEFAULT_MOCK_MODULES = [
  { id: "module-1", order_number: 1, title: "Финансовая грамотность" },
  { id: "module-2", order_number: 2, title: "Масштаб и пропорции" },
  { id: "module-3", order_number: 3, title: "Логика и вероятность" },
  { id: "module-4", order_number: 4, title: "Статистика и графики" },
  { id: "module-5", order_number: 5, title: "Геометрия в жизни" },
];

// 5 content steps per module: Video -> Lecture 1 -> Lecture 2 -> Lecture 3 -> Test
const DEFAULT_MOCK_STEPS = {
  "module-1": [
    {
      id: "step-1-1",
      module_id: "module-1",
      order_number: 1,
      type: "video",
      videoUrl: "https://www.youtube.com/watch?v=kS6d48c95pI",
      video_url: "https://www.youtube.com/watch?v=kS6d48c95pI",
      content: "Вводный видеоурок о простых и сложных процентах, их разнице и практическом применении в повседневной жизни.",
      comments: [],
      attachments: []
    },
    {
      id: "step-1-2",
      module_id: "module-1",
      order_number: 2,
      type: "lecture",
      content: `<h3>Простые проценты</h3>
<p>В финансовой математике простые проценты начисляются только на первоначальную сумму долга или вклада. Формула простых процентов:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$S = P \\times (1 + r \\times t)$$
</div>
<p>Где:</p>
<ul>
  <li>$$P$$ — основная сумма займа (кредита) или вклада</li>
  <li>$$r$$ — годовая процентная ставка (в долях единицы, например, $$0.12$$ для $$12\\%$$)</li>
  <li>$$t$$ — срок кредита или вклада в годах</li>
  <li>$$S$$ — итоговая сумма к возврату/получению</li>
</ul>
<p>Сумма переплаты по займу или полученного дохода по вкладу составляет:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-blue-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$I = S - P = P \\times r \\times t$$
</div>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-1-3",
      module_id: "module-1",
      order_number: 3,
      type: "lecture",
      content: `<h3>Сложные проценты</h3>
<p>При начислении сложных процентов процентный доход прибавляется к основной сумме, и в следующем периоде проценты начисляются уже на эту новую, увеличенную сумму. Это явление называют капитализацией процентов.</p>
<p>Формула сложных процентов:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$S = P \\times (1 + r)^t$$
</div>
<p>Сложные проценты позволяют капиталу расти намного быстрее на длинных временных промежутках.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-1-4",
      module_id: "module-1",
      order_number: 4,
      type: "lecture",
      content: `<h3>Инфляция и реальная ставка</h3>
<p>Инфляция — это процесс обесценивания денег, при котором снижается их покупательная способность. Чтобы оценить реальный доход от вклада с учетом инфляции, используется формула Фишера или ее упрощенный вариант:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$r_{\\text{реальная}} \\approx r_{\\text{номинальная}} - i$$
</div>
<p>Где $$i$$ — годовой уровень инфляции. Если номинальная ставка по вкладу составляет $$10\\%$$, а инфляция — $$8\\%$$, то реальный прирост капитала составляет всего около $$2\\%$$.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-1-5",
      module_id: "module-1",
      order_number: 5,
      type: "test",
      points: 50,
      questions: [
        {
          id: "q1-1",
          question: "Вы положили 100 000 сомов на депозит под 10% простых процентов годовых. Какова будет сумма вклада через 3 года?",
          options: ["130 000", "133 100", "110 000", "120 000"],
          correct: "130 000"
        },
        {
          id: "q1-2",
          question: "Вы положили 10 000 сомов под 10% сложных процентов (с ежегодной капитализацией). Сколько сомов будет на счету через 2 года?",
          options: ["12 100", "12 000", "11 000", "13 000"],
          correct: "12 100"
        },
        {
          id: "q1-3",
          question: "Номинальная ставка по вкладу составляет 15% годовых, а годовая инфляция равна 9%. Чему равна реальная процентная ставка?",
          options: ["6%", "24%", "1.67%", "15%"],
          correct: "6%"
        }
      ],
      comments: [],
      attachments: []
    }
  ],
  "module-2": [
    {
      id: "step-2-1",
      module_id: "module-2",
      order_number: 1,
      type: "video",
      videoUrl: "https://www.youtube.com/watch?v=USmit5WGDas",
      video_url: "https://www.youtube.com/watch?v=USmit5WGDas",
      content: "Видеоразбор: Масштаб и пропорции в географии, архитектуре, кулинарии и реальной жизни.",
      comments: [],
      attachments: []
    },
    {
      id: "step-2-2",
      module_id: "module-2",
      order_number: 2,
      type: "lecture",
      content: `<h3>Пропорция и её основное свойство</h3>
<p>Пропорция — это равенство двух отношений. Записывается как:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$\\frac{a}{b} = \\frac{c}{d}$$
</div>
<p>Основное свойство пропорции: произведение крайних членов равно произведению средних членов:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-blue-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$a \\times d = b \\times c$$
</div>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-2-3",
      module_id: "module-2",
      order_number: 3,
      type: "lecture",
      content: `<h3>Прямая и обратная пропорциональности</h3>
<p>Две величины называют <strong>прямо пропорциональными</strong>, если при увеличении одной из них в несколько раз другая увеличивается во столько же раз. Например, количество купленного товара и его общая стоимость.</p>
<p>Две величины называют <strong>обратно пропорциональными</strong>, если при увеличении одной из них другая уменьшается во столько же раз. Например, скорость движения автомобиля и время, затраченное на один и тот же путь.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-2-4",
      module_id: "module-2",
      order_number: 4,
      type: "lecture",
      content: `<h3>Масштаб</h3>
<p>Масштаб — это отношение длины отрезка на карте или чертеже к его реальной длине на местности. Записывается как отношение чисел. Например, масштаб $$1:50\\,000$$ означает, что $$1\\text{ см}$$ на карте соответствует $$50\\,000\\text{ см}$$ (или $$500\\text{ м}$$) в реальности.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-2-5",
      module_id: "module-2",
      order_number: 5,
      type: "test",
      points: 50,
      questions: [
        {
          id: "q2-1",
          question: "Для приготовления пирога на 2 человек требуется 150 граммов муки. Сколько граммов муки потребуется для пирога на 6 человек?",
          options: ["450", "300", "600", "750"],
          correct: "450"
        },
        {
          id: "q2-2",
          question: "При скорости 60 км/ч автомобиль проезжает путь за 4 часа. За сколько часов он проедет этот же путь при скорости 80 км/ч?",
          options: ["3 часа", "5 часов", "2.5 часа", "3.5 часа"],
          correct: "3 часа"
        },
        {
          id: "q2-3",
          question: "На карте масштаба 1:100 000 расстояние между поселками составляет 5 см. Каково реальное расстояние между ними в километрах?",
          options: ["5", "50", "0.5", "500"],
          correct: "5"
        }
      ],
      comments: [],
      attachments: []
    }
  ],
  "module-3": [
    {
      id: "step-3-1",
      module_id: "module-3",
      order_number: 1,
      type: "video",
      videoUrl: "https://www.youtube.com/watch?v=uzkc-qNVoOk",
      video_url: "https://www.youtube.com/watch?v=uzkc-qNVoOk",
      content: "Основы теории вероятностей: исходы, классическое определение вероятности и жизненные примеры.",
      comments: [],
      attachments: []
    },
    {
      id: "step-3-2",
      module_id: "module-3",
      order_number: 2,
      type: "lecture",
      content: `<h3>Классическое определение вероятности</h3>
<p>Вероятность события $$A$$ — это отношение числа благоприятных исходов $$m$$ к общему числу равновозможных элементарных исходов $$n$$:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$P(A) = \\frac{m}{n}$$
</div>
<p>Вероятность любого события лежит в диапазоне от $$0$$ (невозможное событие) до $$1$$ (достоверное событие).</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-3-3",
      module_id: "module-3",
      order_number: 3,
      type: "lecture",
      content: `<h3>Сложение и умножение вероятностей</h3>
<p>Если события $$A$$ и $$B$$ несовместны (не могут произойти одновременно), то вероятность наступления хотя бы одного из них равна сумме их вероятностей:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$P(A + B) = P(A) + P(B)$$
</div>
<p>Если события $$A$$ и $$B$$ независимы, то вероятность их совместного появления равна произведению их вероятностей:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-blue-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$P(A \\cap B) = P(A) \\times P(B)$$
</div>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-3-4",
      module_id: "module-3",
      order_number: 4,
      type: "lecture",
      content: `<h3>Основы комбинаторики</h3>
<p>Для подсчета числа исходов используются комбинаторные формулы:</p>
<p><strong>Перестановки</strong> — это различные расположения $$n$$ элементов на $$n$$ местах (число способов равно $$n!$$).</p>
<p><strong>Сочетания</strong> — число способов выбрать $$k$$ элементов из $$n$$ без учета порядка:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$C_n^k = \\frac{n!}{k!(n-k)!}$$
</div>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-3-5",
      module_id: "module-3",
      order_number: 5,
      type: "test",
      points: 50,
      questions: [
        {
          id: "q3-1",
          question: "В коробке лежат 4 красных, 6 синих и 10 зеленых шаров. Какова вероятность достать зеленый шар случайным образом?",
          options: ["0.5", "0.2", "0.3", "0.4"],
          correct: "0.5"
        },
        {
          id: "q3-2",
          question: "Бросают две игральные кости. Какова вероятность того, что на обеих костях выпадут шестерки?",
          options: ["1/36", "1/6", "1/12", "1/18"],
          correct: "1/36"
        },
        {
          id: "q3-3",
          question: "Сколько различных двузначных чисел можно составить из цифр 1, 2, 3 при условии, что цифры в числе не повторяются?",
          options: ["6", "9", "3", "8"],
          correct: "6"
        }
      ],
      comments: [],
      attachments: []
    }
  ],
  "module-4": [
    {
      id: "step-4-1",
      module_id: "module-4",
      order_number: 1,
      type: "video",
      videoUrl: "https://www.youtube.com/watch?v=B1HEzNTGeZ4",
      video_url: "https://www.youtube.com/watch?v=B1HEzNTGeZ4",
      content: "Анализ данных: среднее арифметическое значение, медиана, размах и чтение графиков.",
      comments: [],
      attachments: []
    },
    {
      id: "step-4-2",
      module_id: "module-4",
      order_number: 2,
      type: "lecture",
      content: `<h3>Среднее арифметическое и медиана</h3>
<p><strong>Среднее арифметическое</strong> набора чисел — это их сумма, деленная на их количество:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$\\bar{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n}$$
</div>
<p><strong>Медиана</strong> — это число, стоящее посередине упорядоченного по возрастанию ряда чисел. Если количество чисел четное, медиана равна среднему арифметическому двух средних чисел.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-4-3",
      module_id: "module-4",
      order_number: 3,
      type: "lecture",
      content: `<h3>Размах, мода и дисперсия</h3>
<p><strong>Размах</strong> — разность между наибольшим и наименьшим значениями в выборке.</p>
<p><strong>Мода</strong> — значение, которое встречается в ряду данных наиболее часто.</p>
<p><strong>Дисперсия</strong> — среднее квадратическое отклонение данных от их среднего значения, характеризующее меру разброса величин.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-4-4",
      module_id: "module-4",
      order_number: 4,
      type: "lecture",
      content: `<h3>Интерпретация диаграмм</h3>
<p>Статистика часто визуализируется с помощью:</p>
<ul>
  <li><strong>Столбчатых диаграмм</strong> (для сравнения категорий)</li>
  <li><strong>Линейных графиков</strong> (для отображения изменений во времени)</li>
  <li><strong>Круговых диаграмм</strong> (для демонстрации долей целого)</li>
</ul>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-4-5",
      module_id: "module-4",
      order_number: 5,
      type: "test",
      points: 50,
      questions: [
        {
          id: "q4-1",
          question: "Даны оценки ученика: 3, 4, 5, 4, 4. Чему равно среднее арифметическое оценок?",
          options: ["4", "4.2", "3.8", "4.5"],
          correct: "4"
        },
        {
          id: "q4-2",
          question: "Найдите медиану числового ряда: 12, 5, 22, 17, 10, 14, 19.",
          options: ["14", "12", "17", "13"],
          correct: "14"
        },
        {
          id: "q4-3",
          question: "Чему равен размах числового набора: 23, 12, 45, 8, 30?",
          options: ["37", "45", "8", "23"],
          correct: "37"
        }
      ],
      comments: [],
      attachments: []
    }
  ],
  "module-5": [
    {
      id: "step-5-1",
      module_id: "module-5",
      order_number: 1,
      type: "video",
      videoUrl: "https://www.youtube.com/watch?v=d8EA5TxGycY",
      video_url: "https://www.youtube.com/watch?v=d8EA5TxGycY",
      content: "Прикладная геометрия в быту: расчет площади стен для покраски, вычисление объемов и теорема Пифагора.",
      comments: [],
      attachments: []
    },
    {
      id: "step-5-2",
      module_id: "module-5",
      order_number: 2,
      type: "lecture",
      content: `<h3>Площадь и периметр плоских фигур</h3>
<p><strong>Прямоугольник:</strong> Периметр $$P = 2(a + b)$$, Площадь $$S = a \\times b$$.</p>
<p><strong>Треугольник:</strong> Площадь $$S = \\frac{1}{2} a h$$, где $$a$$ — основание, $$h$$ — высота.</p>
<p><strong>Круг:</strong> Длина окружности $$C = 2\\pi r$$, Площадь $$S = \\pi r^2$$. Используем $$\\pi \\approx 3.14$$.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-5-3",
      module_id: "module-5",
      order_number: 3,
      type: "lecture",
      content: `<h3>Теорема Пифагора в реальном мире</h3>
<p>В прямоугольном треугольнике квадрат длины гипотенузы равен сумме квадратов длин катетов:</p>
<div class="my-4 p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-emerald-500 rounded font-mono text-center text-[#111827] dark:text-gray-200">
  $$c^2 = a^2 + b^2$$
</div>
<p>Теорема Пифагора помогает находить кратчайшие расстояния на плоскости, высоту зданий, длину стропил для крыш и многое другое.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-5-4",
      module_id: "module-5",
      order_number: 4,
      type: "lecture",
      content: `<h3>Объем пространственных тел</h3>
<p><strong>Прямоугольный параллелепипед:</strong> $$V = a \\times b \\times c$$, где $$a, b, c$$ — длина, ширина, высота.</p>
<p><strong>Цилиндр:</strong> $$V = \\pi r^2 h$$, где $$r$$ — радиус основания, $$h$$ — высота цилиндра.</p>`,
      comments: [],
      attachments: []
    },
    {
      id: "step-5-5",
      module_id: "module-5",
      order_number: 5,
      type: "test",
      points: 50,
      questions: [
        {
          id: "q5-1",
          question: "Площадь прямоугольной комнаты равна 24 кв.м. Её длина равна 6 м. Каков периметр комнаты в метрах?",
          options: ["20", "10", "24", "16"],
          correct: "20"
        },
        {
          id: "q5-2",
          question: "Катеты прямоугольного треугольника равны 9 см и 12 см. Найдите гипотенузу в сантиметрах.",
          options: ["15", "18", "21", "13"],
          correct: "15"
        },
        {
          id: "q5-3",
          question: "Резервуар для воды имеет форму цилиндра радиусом основания 2 м и высотой 5 м. Каков объем резервуара в кубических метрах (округлите до целых)?",
          options: ["63", "31", "20", "126"],
          correct: "63"
        }
      ],
      comments: [],
      attachments: []
    }
  ]
};

// Seed default users for Mock Mode
const seedMockUsers = () => {
  const SEED_KEY = 'mathquest_seed_v4';
  if (!localStorage.getItem(SEED_KEY) || !localStorage.getItem('mathquest_users')) {
    // Clear old state to ensure it resets
    localStorage.removeItem('mathquest_users');
    localStorage.removeItem('mathquest_active_user');

    const defaultUsers = [
      { id: "admin-1", name: "Администратор", email: "admin@mathquest.kg", password: "123", role: "admin" }
    ];
    localStorage.setItem('mathquest_users', JSON.stringify(defaultUsers));

    // Initialize profile
    localStorage.setItem("mock_profile_admin-1", JSON.stringify({ total_points: 0, role: "admin", name: "Администратор" }));
    localStorage.setItem("mock_progress_admin-1", JSON.stringify({}));

    localStorage.setItem(SEED_KEY, '1');
  }
};

seedMockUsers();

export const useCourseStore = create((set, get) => ({
  user: null,
  profile: { total_points: 0, role: 'student' },
  profileLoaded: false,
  viewAsStudent: localStorage.getItem('mathquest_view_as_student') === 'true',
  setViewAsStudent: (val) => {
    set({ viewAsStudent: val });
    localStorage.setItem('mathquest_view_as_student', String(val));
  },
  modules: [],
  steps: [],
  userProgress: {}, // key: stepId, value: boolean
  activeStep: null,
  loading: false,
  error: null,
  darkMode: false,
  allProfiles: [], // Loaded for Teachers & Admins

  // Dark Mode Actions
  initDarkMode: () => {
    const saved = localStorage.getItem('darkMode') === 'true';
    set({ darkMode: saved });
    if (saved) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  toggleDarkMode: () => {
    const current = get().darkMode;
    const next = !current;
    set({ darkMode: next });
    localStorage.setItem('darkMode', String(next));
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  // Initialize Auth Observer
  initAuth: () => {
    get().initDarkMode();

    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        set({ user: session?.user || null });
        if (session?.user) {
          get().fetchProfileAndProgress();
        }
      });

      supabase.auth.onAuthStateChange((_event, session) => {
        set({ user: session?.user || null });
        if (session?.user) {
          get().fetchProfileAndProgress();
        } else {
          set({ profile: { total_points: 0, role: 'student' }, userProgress: {} });
        }
      });
    } else {
      // Mock Mode Auth Restore
      const activeUser = localStorage.getItem('mathquest_active_user');
      if (activeUser) {
        const parsed = JSON.parse(activeUser);
        set({ user: parsed });
        get().fetchProfileAndProgress();
      }
    }
  },

  // Auth Operations
  login: async (email, password) => {
    set({ loading: true, error: null });
    const normalizedEmail = (email || '').trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    // Admin Backdoor
    if (normalizedEmail === 'dokturbekov.16@gmail.com' && trimmedPassword === '123') {
      const adminUser = { id: 'admin-hardcoded', email: "dokturbekov.16@gmail.com", name: "Чынгыз", role: "admin", score: 5000 };
      localStorage.setItem('mathquest_active_user', JSON.stringify(adminUser));
      localStorage.setItem('mock_profile_admin-hardcoded', JSON.stringify({ total_points: 5000, role: "admin", name: "Чынгыз" }));
      localStorage.setItem('mock_progress_admin-hardcoded', JSON.stringify({}));
      set({ user: adminUser, loading: false });
      await get().fetchProfileAndProgress();
      return true;
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password: trimmedPassword });
      if (error) {
        set({ error: error.message, loading: false });
        return false;
      }
    } else {
      // Mock Login
      const users = JSON.parse(localStorage.getItem('mathquest_users') || '[]');
      const existing = users.find(u => u.email.trim().toLowerCase() === normalizedEmail && u.password.trim() === trimmedPassword);
      if (existing) {
        localStorage.setItem('mathquest_active_user', JSON.stringify(existing));
        set({ user: existing, loading: false });
        await get().fetchProfileAndProgress();
      } else {
        set({ error: "Неверный email или пароль", loading: false });
        return false;
      }
    }
    return true;
  },

  signup: async (email, password, role = 'student', inviteToken = '', name = '') => {
    set({ loading: true, error: null });
    const normalizedEmail = (email || '').trim().toLowerCase();
    const trimmedPassword = (password || '').trim();
    
    // Safety check: force role to student if role is admin and email is not dokturbekov.16@gmail.com
    let finalRole = role;
    if (finalRole === 'admin' && normalizedEmail !== 'dokturbekov.16@gmail.com' && normalizedEmail !== 'admin@mathquest.kg') {
      finalRole = 'student';
    }
    
    // Safety check: force role to student if role is teacher but token is invalid
    if (finalRole === 'teacher' && inviteToken !== 'TEACHER-2026') {
      set({ error: "Неверный код приглашения для регистрации преподавателя", loading: false });
      return false;
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signUp({ 
        email: normalizedEmail, 
        password: trimmedPassword,
        options: {
          data: {
            role: finalRole,
            name: name
          }
        }
      });
      if (error) {
        set({ error: error.message, loading: false });
        return false;
      }
    } else {
      // Mock Signup
      const users = JSON.parse(localStorage.getItem('mathquest_users') || '[]');
      if (users.find(u => u.email.trim().toLowerCase() === normalizedEmail)) {
        set({ error: "Пользователь с таким email уже существует", loading: false });
        return false;
      }
      const newId = 'user-' + Math.random().toString(36).substr(2, 9);
      const newUser = { id: newId, name, email: normalizedEmail, password: trimmedPassword, role: finalRole };
      users.push(newUser);
      localStorage.setItem('mathquest_users', JSON.stringify(users));

      // Auto login in mock
      localStorage.setItem('mathquest_active_user', JSON.stringify(newUser));
      
      // Initialize mock profile and progress
      localStorage.setItem(`mock_profile_${newId}`, JSON.stringify({ total_points: 0, role: finalRole, name }));
      localStorage.setItem(`mock_progress_${newId}`, JSON.stringify({}));

      set({ user: newUser, loading: false });
      await get().fetchProfileAndProgress();
    }
    return true;
  },

  logout: async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem('mathquest_active_user');
      set({ user: null, profile: { total_points: 0, role: 'student' }, userProgress: {} });
    }
  },

  // Fetch modules
  fetchModules: async () => {
    set({ loading: true });
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .order('order_number', { ascending: true });
      if (error) {
        set({ error: error.message, loading: false });
      } else {
        set({ modules: data, loading: false });
      }
    } else {
      // Load Mocks + Custom Mocks, filtering out deleted default modules
      const deletedMods = JSON.parse(localStorage.getItem('mock_deleted_modules') || '[]');
      const customMods = JSON.parse(localStorage.getItem('mock_custom_modules') || '[]');
      const visibleDefault = DEFAULT_MOCK_MODULES.filter(m => !deletedMods.includes(m.id));
      set({ modules: [...visibleDefault, ...customMods], loading: false });
    }
  },

  // Fetch steps
  fetchSteps: async (moduleId) => {
    set({ loading: true, steps: [], activeStep: null });
    if (isSupabaseConfigured) {
      const { data: stepList, error: stepErr } = await supabase
        .from('steps')
        .select(`
          id,
          module_id,
          order_number,
          type,
          content_lectures (content, video_url),
          content_videos (video_url),
          content_quests (question, correct_answer, points, hint)
        `)
        .eq('module_id', moduleId)
        .order('order_number', { ascending: true });

      if (stepErr) {
        set({ error: stepErr.message, loading: false });
      } else {
        const normalized = stepList.map(st => {
          const base = {
            id: st.id,
            module_id: st.module_id,
            order_number: st.order_number,
            type: st.type
          };
          if (st.type === 'lecture' && st.content_lectures) {
            base.content = st.content_lectures.content;
            base.videoUrl = st.content_lectures.video_url || '';
            base.video_url = st.content_lectures.video_url || '';
          } else if (st.type === 'video' && st.content_videos) {
            base.videoUrl = st.content_videos.video_url;
            base.video_url = st.content_videos.video_url;
          } else if (st.type === 'quest' && st.content_quests) {
            base.question = st.content_quests.question;
            base.correct_answer = st.content_quests.correct_answer;
            base.points = st.content_quests.points;
            base.hint = st.content_quests.hint || '';
          }
          return base;
        });
        set({ steps: normalized, activeStep: normalized[0] || null, loading: false });
      }
    } else {
      // Fetch default mock steps + custom mock steps, filtering out deleted ones
      const deletedSteps = JSON.parse(localStorage.getItem('mock_deleted_steps') || '[]');
      const defaultList = (DEFAULT_MOCK_STEPS[moduleId] || []).filter(st => !deletedSteps.includes(st.id));
      const customStepsMap = JSON.parse(localStorage.getItem('mock_custom_steps') || '{}');
      const customList = customStepsMap[moduleId] || [];
      const combined = [...defaultList, ...customList].sort((a,b) => a.order_number - b.order_number);

      // Load comments from localStorage
      const stepCommentsMap = JSON.parse(localStorage.getItem('mathquest_step_comments') || '{}');
      // Load attachments from localStorage
      const stepAttachmentsMap = JSON.parse(localStorage.getItem('mathquest_step_attachments') || '{}');

      const combinedNormalized = combined.map(step => ({
        ...step,
        comments: stepCommentsMap[step.id] || step.comments || [],
        attachments: stepAttachmentsMap[step.id] || step.attachments || []
      }));

      set({ steps: combinedNormalized, activeStep: combinedNormalized[0] || null, loading: false });
    }
  },

  // Fetch individual progress and profile
  fetchProfileAndProgress: async () => {
    const { user } = get();
    if (!user) return;

    try {
      if (isSupabaseConfigured) {
        // 1. Fetch total points and role
        const { data: prof, error: profErr } = await supabase
          .from('profiles')
          .select('total_points, role')
          .eq('user_id', user.id)
          .single();
        
        if (!profErr && prof) {
          // Enforce strict single admin exclusivity in Supabase
          let finalRole = prof.role || 'student';
          if (finalRole === 'admin' && user.email !== 'dokturbekov.16@gmail.com') {
            finalRole = 'student';
            await supabase.from('profiles').update({ role: 'student' }).eq('user_id', user.id);
          }
          set({ profile: { total_points: prof.total_points, role: finalRole } });
        } else if (profErr && profErr.code === 'PGRST116') {
          let finalRole = 'student';
          if (user.email === 'dokturbekov.16@gmail.com') {
            finalRole = 'admin';
          }
          const { data: newProf } = await supabase
            .from('profiles')
            .insert({ user_id: user.id, total_points: 0, role: finalRole })
            .select()
            .single();
          if (newProf) {
            set({ profile: { total_points: newProf.total_points, role: newProf.role } });
          }
        }

        // 2. Fetch completed steps
        const { data: prog, error: progErr } = await supabase
          .from('user_progress')
          .select('step_id, is_completed')
          .eq('user_id', user.id);

        if (!progErr && prog) {
          const progressMap = {};
          prog.forEach(p => {
            progressMap[p.step_id] = p.is_completed;
          });
          set({ userProgress: progressMap });
        }
      } else {
        // Mock progress & points
        const profileKey = `mock_profile_${user.id}`;
        const progressKey = `mock_progress_${user.id}`;

        let prof = { total_points: 0, role: user.role || 'student', name: user.name || '' };
        try {
          const storedProf = localStorage.getItem(profileKey);
          if (storedProf) {
            prof = JSON.parse(storedProf);
          } else {
            localStorage.setItem(profileKey, JSON.stringify(prof));
          }
        } catch (e) {
          console.error("Error parsing mock profile JSON", e);
        }

        let prog = {};
        try {
          const storedProg = localStorage.getItem(progressKey);
          if (storedProg) prog = JSON.parse(storedProg);
        } catch (e) {
          console.error("Error parsing mock progress JSON", e);
        }

        // Enforce strict single admin exclusivity in Mock Mode
        if (prof.role === 'admin' && user.email !== 'dokturbekov.16@gmail.com') {
          prof.role = 'student';
          localStorage.setItem(profileKey, JSON.stringify(prof));
        }
        
        // Auto-assign admin role to the correct admin email
        if (user.email === 'dokturbekov.16@gmail.com' && prof.role !== 'admin') {
          prof.role = 'admin';
          localStorage.setItem(profileKey, JSON.stringify(prof));
        }

        set({ profile: prof, userProgress: prog });
      }
    } catch (e) {
      console.error("Error fetching profile:", e);
    } finally {
      set({ profileLoaded: true });
    }
  },

  // RBAC Profile Actions
  updateUserRole: async (newRole) => {
    const { user, profile } = get();
    if (!user) return;

    let finalRole = newRole;
    if (finalRole === 'admin' && user.email !== 'dokturbekov.16@gmail.com') {
      finalRole = 'student';
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('profiles')
        .update({ role: finalRole })
        .eq('user_id', user.id);
      if (error) {
        console.error("Error updating role:", error.message);
        return;
      }
    } else {
      // Update in mathquest_users list
      const users = JSON.parse(localStorage.getItem('mathquest_users') || '[]');
      const updatedUsers = users.map(u => {
        if (u.id === user.id) {
          return { ...u, role: finalRole };
        }
        return u;
      });
      localStorage.setItem('mathquest_users', JSON.stringify(updatedUsers));

      // Update active user session
      const activeUser = { ...user, role: finalRole };
      localStorage.setItem('mathquest_active_user', JSON.stringify(activeUser));
      set({ user: activeUser });

      const profileKey = `mock_profile_${user.id}`;
      const updated = { ...profile, role: finalRole };
      localStorage.setItem(profileKey, JSON.stringify(updated));
    }

    set({ profile: { ...profile, role: finalRole } });
  },

  // Fetch all user profiles for Teachers and Admins
  fetchAllProfiles: async () => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*');
      if (!error && data) {
        const mapped = data.map(p => ({
          id: p.id,
          user_id: p.user_id,
          email: `User (${p.user_id.slice(0, 6)})`,
          total_points: p.total_points,
          role: p.role
        }));
        set({ allProfiles: mapped });
      }
    } else {
      // Fetch all Mock accounts
      const dbUsers = JSON.parse(localStorage.getItem('mathquest_users') || '[]');
      const list = dbUsers.map(u => {
        const prof = JSON.parse(localStorage.getItem(`mock_profile_${u.id}`) || JSON.stringify({ total_points: 0, role: u.role, name: u.name }));
        const prog = JSON.parse(localStorage.getItem(`mock_progress_${u.id}`) || '{}');
        const completedCount = Object.values(prog).filter(v => v === true).length;

        return {
          id: u.id,
          email: u.email,
          name: u.name || u.email.split('@')[0],
          total_points: prof.total_points,
          role: prof.role || u.role || 'student',
          completedCount
        };
      });
      set({ allProfiles: list });
    }
  },

  // Admin: Change other users roles
  adminUpdateUserRole: async (userId, targetRole) => {
    let userEmail = '';
    if (!isSupabaseConfigured) {
      const dbUsers = JSON.parse(localStorage.getItem('mathquest_users') || '[]');
      const targetUser = dbUsers.find(u => u.id === userId);
      if (targetUser) userEmail = targetUser.email;
    }

    let finalRole = targetRole;
    if (finalRole === 'admin' && userEmail !== 'dokturbekov.16@gmail.com') {
      finalRole = 'student';
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('profiles')
        .update({ role: finalRole })
        .eq('id', userId);
      if (!error) {
        get().fetchAllProfiles();
      }
    } else {
      // Update in mathquest_users
      const users = JSON.parse(localStorage.getItem('mathquest_users') || '[]');
      const updatedUsers = users.map(u => {
        if (u.id === userId) {
          return { ...u, role: finalRole };
        }
        return u;
      });
      localStorage.setItem('mathquest_users', JSON.stringify(updatedUsers));

      // If they are the active user, update active user session too
      const activeUserStr = localStorage.getItem('mathquest_active_user');
      if (activeUserStr) {
        const activeUser = JSON.parse(activeUserStr);
        if (activeUser.id === userId) {
          activeUser.role = finalRole;
          localStorage.setItem('mathquest_active_user', JSON.stringify(activeUser));
          set({ user: activeUser, profile: { ...get().profile, role: finalRole } });
        }
      }

      const profileKey = `mock_profile_${userId}`;
      const prof = JSON.parse(localStorage.getItem(profileKey) || '{"total_points": 0}');
      prof.role = finalRole;
      localStorage.setItem(profileKey, JSON.stringify(prof));
      get().fetchAllProfiles();
    }
  },

  // Admin: Delete user
  adminDeleteUser: async (userId) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);
      if (!error) {
        get().fetchAllProfiles();
      }
    } else {
      let dbUsers = JSON.parse(localStorage.getItem('mathquest_users') || '[]');
      dbUsers = dbUsers.filter(u => u.id !== userId);
      localStorage.setItem('mathquest_users', JSON.stringify(dbUsers));

      localStorage.removeItem(`mock_profile_${userId}`);
      localStorage.removeItem(`mock_progress_${userId}`);
      get().fetchAllProfiles();
    }
  },

  // Course Builder Actions (Teacher Panel)
  addModule: async (title, videoUrl = '', documentName = '') => {
    set({ loading: true });
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('modules')
        .insert({
          title: title,
          order_number: get().modules.length + 1,
          video_url: videoUrl,
          document_name: documentName
        })
        .select()
        .single();
      set({ loading: false });
      if (error) {
        toast.error("Ошибка при создании модуля: " + error.message);
        return false;
      }
      get().fetchModules();
      return true;
    } else {
      const customMods = JSON.parse(localStorage.getItem('mock_custom_modules') || '[]');
      const newModule = {
        id: `module-custom-${Math.random().toString(36).substr(2, 9)}`,
        order_number: customMods.length + DEFAULT_MOCK_MODULES.length + 1,
        title: title,
        video_url: videoUrl,
        document_name: documentName
      };
      customMods.push(newModule);
      localStorage.setItem('mock_custom_modules', JSON.stringify(customMods));
      set({ loading: false });
      get().fetchModules();
      return true;
    }
  },

  addStep: async (moduleId, stepData) => {
    set({ loading: true });
    if (isSupabaseConfigured) {
      const { data: step, error: stepErr } = await supabase
        .from('steps')
        .insert({
          module_id: moduleId,
          order_number: parseInt(stepData.order_number),
          type: stepData.type
        })
        .select()
        .single();

      if (stepErr) {
        toast.error("Ошибка при добавлении шага: " + stepErr.message);
        set({ loading: false });
        return false;
      }

      let contentErr = null;
      if (stepData.type === 'lecture') {
        const { error } = await supabase
          .from('content_lectures')
          .insert({
            step_id: step.id,
            content: stepData.content,
            video_url: stepData.videoUrl || stepData.video_url || ''
          });
        contentErr = error;
      } else if (stepData.type === 'video') {
        const { error } = await supabase
          .from('content_videos')
          .insert({
            step_id: step.id,
            video_url: stepData.video_url || stepData.videoUrl || ''
          });
        contentErr = error;
      } else if (stepData.type === 'quest') {
        const { error } = await supabase
          .from('content_quests')
          .insert({
            step_id: step.id,
            question: stepData.question,
            correct_answer: stepData.correct_answer,
            points: parseInt(stepData.points),
            hint: stepData.hint || ''
          });
        contentErr = error;
      }

      set({ loading: false });
      if (contentErr) {
        toast.error("Ошибка при создании контента: " + contentErr.message);
        return false;
      }
      get().fetchSteps(moduleId);
      return true;
    } else {
      const customStepsMap = JSON.parse(localStorage.getItem('mock_custom_steps') || '{}');
      if (!customStepsMap[moduleId]) {
        customStepsMap[moduleId] = [];
      }

      const newStep = {
        id: `step-custom-${Math.random().toString(36).substr(2, 9)}`,
        module_id: moduleId,
        order_number: parseInt(stepData.order_number),
        type: stepData.type,
        ...stepData
      };

      customStepsMap[moduleId].push(newStep);
      localStorage.setItem('mock_custom_steps', JSON.stringify(customStepsMap));
      set({ loading: false });
      get().fetchSteps(moduleId);
      return true;
    }
  },

  deleteModule: async (moduleId) => {
    set({ loading: true });
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('modules')
        .delete()
        .eq('id', moduleId);
      set({ loading: false });
      if (error) {
        toast.error("Ошибка при удалении модуля: " + error.message);
        return false;
      }
      get().fetchModules();
      return true;
    } else {
      const deletedMods = JSON.parse(localStorage.getItem('mock_deleted_modules') || '[]');
      if (moduleId.startsWith('module-') && !moduleId.includes('custom')) {
        deletedMods.push(moduleId);
        localStorage.setItem('mock_deleted_modules', JSON.stringify(deletedMods));
      } else {
        let customMods = JSON.parse(localStorage.getItem('mock_custom_modules') || '[]');
        customMods = customMods.filter(m => m.id !== moduleId);
        localStorage.setItem('mock_custom_modules', JSON.stringify(customMods));
      }

      // Cleanup steps of deleted module in mock map
      const customStepsMap = JSON.parse(localStorage.getItem('mock_custom_steps') || '{}');
      delete customStepsMap[moduleId];
      localStorage.setItem('mock_custom_steps', JSON.stringify(customStepsMap));

      // Cleanup default steps
      const deletedSteps = JSON.parse(localStorage.getItem('mock_deleted_steps') || '[]');
      const defaultSteps = DEFAULT_MOCK_STEPS[moduleId] || [];
      defaultSteps.forEach(st => {
        if (!deletedSteps.includes(st.id)) {
          deletedSteps.push(st.id);
        }
      });
      localStorage.setItem('mock_deleted_steps', JSON.stringify(deletedSteps));

      set({ loading: false });
      get().fetchModules();
      return true;
    }
  },

  deleteStep: async (moduleId, stepId) => {
    set({ loading: true });
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('steps')
        .delete()
        .eq('id', stepId);
      set({ loading: false });
      if (error) {
        toast.error("Ошибка при удалении шага: " + error.message);
        return false;
      }
      get().fetchSteps(moduleId);
      return true;
    } else {
      const deletedSteps = JSON.parse(localStorage.getItem('mock_deleted_steps') || '[]');
      if (stepId.startsWith('step-') && !stepId.includes('custom')) {
        if (!deletedSteps.includes(stepId)) {
          deletedSteps.push(stepId);
        }
        localStorage.setItem('mock_deleted_steps', JSON.stringify(deletedSteps));
      } else {
        const customStepsMap = JSON.parse(localStorage.getItem('mock_custom_steps') || '{}');
        if (customStepsMap[moduleId]) {
          customStepsMap[moduleId] = customStepsMap[moduleId].filter(st => st.id !== stepId);
          localStorage.setItem('mock_custom_steps', JSON.stringify(customStepsMap));
        }
      }
      set({ loading: false });
      get().fetchSteps(moduleId);
      return true;
    }
  },

  updateStep: async (moduleId, stepId, stepData) => {
    set({ loading: true });
    if (isSupabaseConfigured) {
      const { error: stepErr } = await supabase
        .from('steps')
        .update({
          order_number: parseInt(stepData.order_number),
          type: stepData.type
        })
        .eq('id', stepId);

      if (stepErr) {
        toast.error("Ошибка при обновлении шага: " + stepErr.message);
        set({ loading: false });
        return false;
      }

      let contentErr = null;
      if (stepData.type === 'lecture') {
        const { error } = await supabase
          .from('content_lectures')
          .upsert({
            step_id: stepId,
            content: stepData.content,
            video_url: stepData.videoUrl || stepData.video_url || ''
          });
        contentErr = error;
      } else if (stepData.type === 'video') {
        const { error } = await supabase
          .from('content_videos')
          .upsert({
            step_id: stepId,
            video_url: stepData.video_url || stepData.videoUrl || ''
          });
        contentErr = error;
      } else if (stepData.type === 'quest') {
        const { error } = await supabase
          .from('content_quests')
          .upsert({
            step_id: stepId,
            question: stepData.question,
            correct_answer: stepData.correct_answer,
            points: parseInt(stepData.points),
            hint: stepData.hint || ''
          });
        contentErr = error;
      }

      set({ loading: false });
      if (contentErr) {
        toast.error("Ошибка при обновлении контента: " + contentErr.message);
        return false;
      }
      get().fetchSteps(moduleId);
      return true;
    } else {
      const customStepsMap = JSON.parse(localStorage.getItem('mock_custom_steps') || '{}');
      if (!customStepsMap[moduleId]) {
        customStepsMap[moduleId] = [];
      }

      const isCustom = stepId.startsWith('step-custom-') || customStepsMap[moduleId].some(st => st.id === stepId);

      if (isCustom) {
        customStepsMap[moduleId] = customStepsMap[moduleId].map(st => {
          if (st.id === stepId) {
            return { ...st, ...stepData };
          }
          return st;
        });
      } else {
        const defaultList = DEFAULT_MOCK_STEPS[moduleId] || [];
        const originalStep = defaultList.find(st => st.id === stepId);
        
        const deletedSteps = JSON.parse(localStorage.getItem('mock_deleted_steps') || '[]');
        if (!deletedSteps.includes(stepId)) {
          deletedSteps.push(stepId);
        }
        localStorage.setItem('mock_deleted_steps', JSON.stringify(deletedSteps));

        const newStep = {
          ...originalStep,
          ...stepData,
          id: stepId
        };
        customStepsMap[moduleId].push(newStep);
      }

      localStorage.setItem('mock_custom_steps', JSON.stringify(customStepsMap));
      set({ loading: false });
      get().fetchSteps(moduleId);
      return true;
    }
  },

  setActiveStep: (step) => {
    set({ activeStep: step });
  },

  markStepComplete: async (stepId) => {
    const { user, userProgress } = get();
    if (!user) return;

    if (userProgress[stepId]) {
      get().advanceToNextStep(stepId);
      return;
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('user_progress')
        .upsert({ user_id: user.id, step_id: stepId, is_completed: true }, { onConflict: 'user_id, step_id' });
      if (error) {
        console.error("Error marking step complete:", error.message);
        return;
      }
    } else {
      const progressKey = `mock_progress_${user.id}`;
      const newProgress = { ...userProgress, [stepId]: true };
      localStorage.setItem(progressKey, JSON.stringify(newProgress));
      set({ userProgress: newProgress });
    }

    set((state) => ({
      userProgress: { ...state.userProgress, [stepId]: true }
    }));

    get().advanceToNextStep(stepId);
  },

  addPoints: async (amount) => {
    const { user, profile } = get();
    if (!user) return;

    const newPoints = (profile.total_points || 0) + amount;

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('profiles')
        .update({ total_points: newPoints })
        .eq('user_id', user.id);
      if (error) {
        console.error("Error adding points:", error.message);
        return;
      }
    } else {
      const profileKey = `mock_profile_${user.id}`;
      const updated = { ...profile, total_points: newPoints };
      localStorage.setItem(profileKey, JSON.stringify(updated));
    }

    set({ profile: { ...profile, total_points: newPoints } });
  },

  advanceToNextStep: (currentStepId) => {
    const { steps } = get();
    const currentIndex = steps.findIndex(st => st.id === currentStepId);
    if (currentIndex !== -1 && currentIndex < steps.length - 1) {
      set({ activeStep: steps[currentIndex + 1] });
    }
  },

  addComment: async (stepId, commentText) => {
    const { user, steps, activeStep } = get();
    if (!user) return false;

    const userName = user.name || user.email.split('@')[0];
    const newComment = {
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userName: userName,
      date: new Date().toLocaleString('ru-RU', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }),
      text: commentText
    };

    // Save to localStorage
    const stepCommentsMap = JSON.parse(localStorage.getItem('mathquest_step_comments') || '{}');
    if (!stepCommentsMap[stepId]) {
      stepCommentsMap[stepId] = [];
    }
    stepCommentsMap[stepId].push(newComment);
    localStorage.setItem('mathquest_step_comments', JSON.stringify(stepCommentsMap));

    // Update state
    const updatedSteps = steps.map(st => {
      if (st.id === stepId) {
        return {
          ...st,
          comments: [...(st.comments || []), newComment]
        };
      }
      return st;
    });

    const updatedActiveStep = activeStep && activeStep.id === stepId
      ? { ...activeStep, comments: [...(activeStep.comments || []), newComment] }
      : activeStep;

    set({ steps: updatedSteps, activeStep: updatedActiveStep });
    return true;
  },

  addAttachment: async (stepId, name, url) => {
    const newAttachment = {
      id: `attachment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name,
      url: url
    };

    // Save to localStorage
    const stepAttachmentsMap = JSON.parse(localStorage.getItem('mathquest_step_attachments') || '{}');
    if (!stepAttachmentsMap[stepId]) {
      stepAttachmentsMap[stepId] = [];
    }
    stepAttachmentsMap[stepId].push(newAttachment);
    localStorage.setItem('mathquest_step_attachments', JSON.stringify(stepAttachmentsMap));

    // Update state
    const { steps, activeStep } = get();
    const updatedSteps = steps.map(st => {
      if (st.id === stepId) {
        return {
          ...st,
          attachments: [...(st.attachments || []), newAttachment]
        };
      }
      return st;
    });

    const updatedActiveStep = activeStep && activeStep.id === stepId
      ? { ...activeStep, attachments: [...(activeStep.attachments || []), newAttachment] }
      : activeStep;

    set({ steps: updatedSteps, activeStep: updatedActiveStep });
    return true;
  },

  getModuleStepsCount: (moduleId) => {
    if (isSupabaseConfigured) {
      const { steps } = get();
      if (steps.length > 0 && steps[0].module_id === moduleId) {
        return steps.length;
      }
      return 5;
    }
    const defaultList = DEFAULT_MOCK_STEPS[moduleId] || [];
    const customStepsMap = JSON.parse(localStorage.getItem('mock_custom_steps') || '{}');
    const customList = customStepsMap[moduleId] || [];
    return defaultList.length + customList.length;
  },

  getTotalStepsCount: () => {
    // Each module has exactly 5 steps: 4 lessons + 1 test
    if (isSupabaseConfigured) {
      const { modules } = get();
      return (modules.length || 5) * 5;
    }
    const moduleCount = Object.keys(DEFAULT_MOCK_STEPS).length;
    const customStepsMap = JSON.parse(localStorage.getItem('mock_custom_steps') || '{}');
    const customModuleCount = Object.keys(customStepsMap).length;
    return (moduleCount + customModuleCount) * 5;
  }
}));
