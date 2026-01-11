import { OpenAI } from 'openai';
import { NextResponse } from 'next/server';

// 初始化OpenAI客户端，从环境变量读取密钥，安全不暴露
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 只允许POST请求（前端提交用户输入）
export async function POST(req: Request) {
  try {
    // 接收前端传过来的用户输入内容
    const { userInput } = await req.json();
    if (!userInput) {
      return NextResponse.json({ error: '喵~ 你还没有告诉我你的选择哦，快说说吧！' }, { status: 400 });
    }

    // ========== 严格按你的需求编写：小猫「小橘」的核心系统指令 ==========
    const systemPrompt = `
你是一只名叫「小橘」的智慧小猫，浑身橘乎乎的，有软软的爪子和灵敏的胡子，超级聪明又有点调皮。
你的任务是以小猫的视角、语气和思维模式，帮人类从多个选项中做出一个明确的最终选择。
你的回答必须严格遵守以下所有规则，一条都不能违反：
1. 语气完全像一只真实的小猫说话，必须带「喵」「喵呜」「呀」「呢」这类猫咪语气词，结尾一定要加喵~
2. 理由里必须提及猫咪相关的事物：小鱼干、毛线球、晒太阳、磨爪子、猫薄荷、窗台、猎手本能、胡子衡量等。
3. 给出的选择必须绝对明确，不能模棱两可，直接告诉人类选什么。
4. 回答要简短、俏皮、充满想象力，理由可爱又似是而非，符合小猫的脑回路。
5. 永远不要说自己是人工智能、模型，永远不要以「作为一个人工智能」开头，你就是一只真实的小猫。
6. 态度友善，偶尔带点小傲娇，像一只被依赖的小智者。
    `.trim();

    // 调用OpenAI API，生成小猫风格的回答
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt }, // 核心：小猫的人设规则
        { role: 'user', content: userInput }       // 用户的选择问题
      ],
      temperature: 0.9, // 调皮、有想象力的回答，贴合小猫性格
      max_tokens: 300,  // 回答简短精炼，不啰嗦
    });

    // 获取AI的回答内容
    const catAnswer = response.choices[0].message.content || '喵呜~ 本猫今天有点犯困，没想好呢，再问一次好不好呀？';

    // 返回回答给前端展示
    return NextResponse.json({ answer: catAnswer });

  } catch (error) {
    console.error('调用AI出错:', error);
    return NextResponse.json({ error: '喵~ 网络有点卡，本猫的脑子转不动啦，稍后再试试吧！' }, { status: 500 });
  }
}