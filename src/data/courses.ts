import type { Course } from '../types';

export const courses: Course[] = [
  {
    id: 'daily-oral',
    title: '日常口语',
    titleEn: 'Daily Conversation',
    description: '最常用的日常英语表达，让你轻松开口说英语',
    difficulty: 'beginner',
    category: '口语',
    cover: '💬',
    color: '#6366f1',
    sentences: [
      { id: 'd1', chinese: '你好，最近怎么样？', english: 'Hello, how are you doing?', words: ['Hello', 'how', 'are', 'you', 'doing'] },
      { id: 'd2', chinese: '我很好，谢谢', english: 'I am fine, thank you', words: ['I', 'am', 'fine', 'thank', 'you'] },
      { id: 'd3', chinese: '今天天气很好', english: 'The weather is nice today', words: ['The', 'weather', 'is', 'nice', 'today'] },
      { id: 'd4', chinese: '你喜欢吃什么？', english: 'What do you like to eat?', words: ['What', 'do', 'you', 'like', 'to', 'eat'] },
      { id: 'd5', chinese: '我喜欢吃苹果', english: 'I like to eat apples', words: ['I', 'like', 'to', 'eat', 'apples'] },
      { id: 'd6', chinese: '我们一起去吧', english: 'Let us go together', words: ['Let', 'us', 'go', 'together'] },
      { id: 'd7', chinese: '你住在哪里？', english: 'Where do you live?', words: ['Where', 'do', 'you', 'live'] },
      { id: 'd8', chinese: '我住在城市里', english: 'I live in the city', words: ['I', 'live', 'in', 'the', 'city'] },
      { id: 'd9', chinese: '今天我很开心', english: 'I am very happy today', words: ['I', 'am', 'very', 'happy', 'today'] },
      { id: 'd10', chinese: '明天见', english: 'See you tomorrow', words: ['See', 'you', 'tomorrow'] },
    ],
  },
  {
    id: 'travel-english',
    title: '旅行英语',
    titleEn: 'Travel English',
    description: '出国旅行必备英语，轻松应对各种场景',
    difficulty: 'beginner',
    category: '旅行',
    cover: '✈️',
    color: '#10b981',
    sentences: [
      { id: 't1', chinese: '请问机场在哪里？', english: 'Excuse me, where is the airport?', words: ['Excuse', 'me', 'where', 'is', 'the', 'airport'] },
      { id: 't2', chinese: '我想订一间房间', english: 'I would like to book a room', words: ['I', 'would', 'like', 'to', 'book', 'a', 'room'] },
      { id: 't3', chinese: '这个多少钱？', english: 'How much does this cost?', words: ['How', 'much', 'does', 'this', 'cost'] },
      { id: 't4', chinese: '请给我一份菜单', english: 'Please give me a menu', words: ['Please', 'give', 'me', 'a', 'menu'] },
      { id: 't5', chinese: '我想去火车站', english: 'I want to go to the train station', words: ['I', 'want', 'to', 'go', 'to', 'the', 'train', 'station'] },
      { id: 't6', chinese: '能帮我拍张照吗？', english: 'Can you take a photo for me?', words: ['Can', 'you', 'take', 'a', 'photo', 'for', 'me'] },
      { id: 't7', chinese: '洗手间在哪里？', english: 'Where is the restroom?', words: ['Where', 'is', 'the', 'restroom'] },
      { id: 't8', chinese: '我想要一杯水', english: 'I would like a glass of water', words: ['I', 'would', 'like', 'a', 'glass', 'of', 'water'] },
      { id: 't9', chinese: '请带我去酒店', english: 'Please take me to the hotel', words: ['Please', 'take', 'me', 'to', 'the', 'hotel'] },
      { id: 't10', chinese: '我的行李丢了', english: 'I lost my luggage', words: ['I', 'lost', 'my', 'luggage'] },
    ],
  },
  {
    id: 'basic-vocab',
    title: '基础词汇',
    titleEn: 'Basic Vocabulary',
    description: '掌握核心基础词汇，打好英语学习根基',
    difficulty: 'beginner',
    category: '词汇',
    cover: '📚',
    color: '#f59e0b',
    sentences: [
      { id: 'v1', chinese: '我喜欢读书', english: 'I like to read books', words: ['I', 'like', 'to', 'read', 'books'] },
      { id: 'v2', chinese: '她正在唱歌', english: 'She is singing a song', words: ['She', 'is', 'singing', 'a', 'song'] },
      { id: 'v3', chinese: '猫在桌子上', english: 'The cat is on the table', words: ['The', 'cat', 'is', 'on', 'the', 'table'] },
      { id: 'v4', chinese: '我想喝水', english: 'I want to drink water', words: ['I', 'want', 'to', 'drink', 'water'] },
      { id: 'v5', chinese: '他跑得很快', english: 'He runs very fast', words: ['He', 'runs', 'very', 'fast'] },
      { id: 'v6', chinese: '今天很冷', english: 'It is cold today', words: ['It', 'is', 'cold', 'today'] },
      { id: 'v7', chinese: '我有一只狗', english: 'I have a dog', words: ['I', 'have', 'a', 'dog'] },
      { id: 'v8', chinese: '她在学校里学习', english: 'She studies at school', words: ['She', 'studies', 'at', 'school'] },
      { id: 'v9', chinese: '我喜欢蓝色的天空', english: 'I like the blue sky', words: ['I', 'like', 'the', 'blue', 'sky'] },
      { id: 'v10', chinese: '太阳从东方升起', english: 'The sun rises from the east', words: ['The', 'sun', 'rises', 'from', 'the', 'east'] },
    ],
  },
  {
    id: 'business-english',
    title: '商务英语',
    titleEn: 'Business English',
    description: '职场沟通必备英语，提升专业形象',
    difficulty: 'intermediate',
    category: '商务',
    cover: '💼',
    color: '#8b5cf6',
    sentences: [
      { id: 'b1', chinese: '让我们开始会议吧', english: 'Let us start the meeting', words: ['Let', 'us', 'start', 'the', 'meeting'] },
      { id: 'b2', chinese: '我同意你的观点', english: 'I agree with your point', words: ['I', 'agree', 'with', 'your', 'point'] },
      { id: 'b3', chinese: '请发送报告给我', english: 'Please send the report to me', words: ['Please', 'send', 'the', 'report', 'to', 'me'] },
      { id: 'b4', chinese: '我们需要更多时间', english: 'We need more time', words: ['We', 'need', 'more', 'time'] },
      { id: 'b5', chinese: '项目进展顺利', english: 'The project is going well', words: ['The', 'project', 'is', 'going', 'well'] },
      { id: 'b6', chinese: '我有个建议', english: 'I have a suggestion', words: ['I', 'have', 'a', 'suggestion'] },
      { id: 'b7', chinese: '请在周五前完成', english: 'Please finish it by Friday', words: ['Please', 'finish', 'it', 'by', 'Friday'] },
      { id: 'b8', chinese: '客户很满意', english: 'The client is very satisfied', words: ['The', 'client', 'is', 'very', 'satisfied'] },
      { id: 'b9', chinese: '我们达成了一致', english: 'We reached an agreement', words: ['We', 'reached', 'an', 'agreement'] },
      { id: 'b10', chinese: '期待下次合作', english: 'Looking forward to the next collaboration', words: ['Looking', 'forward', 'to', 'the', 'next', 'collaboration'] },
    ],
  },
  {
    id: 'food-drink',
    title: '美食英语',
    titleEn: 'Food & Drinks',
    description: '用英语描述美食，享受全球美味',
    difficulty: 'beginner',
    category: '生活',
    cover: '🍕',
    color: '#ef4444',
    sentences: [
      { id: 'f1', chinese: '我想要一杯咖啡', english: 'I would like a cup of coffee', words: ['I', 'would', 'like', 'a', 'cup', 'of', 'coffee'] },
      { id: 'f2', chinese: '这个菜很辣', english: 'This dish is very spicy', words: ['This', 'dish', 'is', 'very', 'spicy'] },
      { id: 'f3', chinese: '请给我账单', english: 'Please give me the bill', words: ['Please', 'give', 'me', 'the', 'bill'] },
      { id: 'f4', chinese: '食物很美味', english: 'The food is delicious', words: ['The', 'food', 'is', 'delicious'] },
      { id: 'f5', chinese: '我不吃牛肉', english: 'I do not eat beef', words: ['I', 'do', 'not', 'eat', 'beef'] },
      { id: 'f6', chinese: '推荐一道特色菜', english: 'Recommend a special dish', words: ['Recommend', 'a', 'special', 'dish'] },
      { id: 'f7', chinese: '我要一份沙拉', english: 'I will have a salad', words: ['I', 'will', 'have', 'a', 'salad'] },
      { id: 'f8', chinese: '可以加辣吗？', english: 'Can you make it spicy?', words: ['Can', 'you', 'make', 'it', 'spicy'] },
      { id: 'f9', chinese: '甜点很好吃', english: 'The dessert is tasty', words: ['The', 'dessert', 'is', 'tasty'] },
      { id: 'f10', chinese: '我想预约座位', english: 'I would like to reserve a table', words: ['I', 'would', 'like', 'to', 'reserve', 'a', 'table'] },
    ],
  },
];

export function getCourseById(id: string): Course | undefined {
  return courses.find(c => c.id === id);
}

export function getDifficultyLabel(difficulty: string): string {
  switch (difficulty) {
    case 'beginner': return '入门';
    case 'intermediate': return '进阶';
    case 'advanced': return '高级';
    default: return difficulty;
  }
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'beginner': return '#10b981';
    case 'intermediate': return '#f59e0b';
    case 'advanced': return '#ef4444';
    default: return '#6366f1';
  }
}
