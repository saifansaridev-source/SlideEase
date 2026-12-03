import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function requireAdmin() {
  const cookieStore = await cookies();
  const sc = cookieStore.get('slidex_session');
  if (!sc) return null;
  const s = verifySession(sc.value);
  return s?.role === 'admin' ? s : null;
}

function revalidateFaqRoutes() {
  try {
    revalidatePath('/faq');
    revalidatePath('/contact');
  } catch {}
}

export async function GET() {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const db = await getDb();
    const faqs = await db.collection('faqs').find({}).sort({ order: 1, createdAt: 1 }).toArray();
    return NextResponse.json({
      success: true,
      faqs: faqs.map((f) => ({ ...f, _id: f._id.toString() })),
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { question, answer, category = 'products', page = 'faq', order = 0, isActive = true } = body;

    if (!question?.trim() || !answer?.trim()) {
      return NextResponse.json({ success: false, error: 'Question and answer are required.' }, { status: 400 });
    }

    const db = await getDb();
    const doc = {
      question: question.trim(),
      answer: answer.trim(),
      category: String(category).trim() || 'products',
      page: String(page).trim() || 'faq',
      order: Number(order) || 0,
      isActive: isActive !== false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const res = await db.collection('faqs').insertOne(doc);
    revalidateFaqRoutes();

    return NextResponse.json({
      success: true,
      faq: { ...doc, _id: res.insertedId.toString() },
      message: 'FAQ created and published.',
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { _id, question, answer, category, page, order, isActive } = body;

    if (!_id) {
      return NextResponse.json({ success: false, error: 'FAQ _id is required.' }, { status: 400 });
    }

    const update = { updatedAt: new Date() };
    if (question !== undefined) update.question = String(question).trim();
    if (answer !== undefined) update.answer = String(answer).trim();
    if (category !== undefined) update.category = String(category).trim();
    if (page !== undefined) update.page = String(page).trim();
    if (order !== undefined) update.order = Number(order) || 0;
    if (isActive !== undefined) update.isActive = Boolean(isActive);

    const db = await getDb();
    await db.collection('faqs').updateOne({ _id: new ObjectId(_id) }, { $set: update });
    revalidateFaqRoutes();

    return NextResponse.json({ success: true, message: 'FAQ updated and published.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'FAQ id is required.' }, { status: 400 });
    }

    const db = await getDb();
    await db.collection('faqs').deleteOne({ _id: new ObjectId(id) });
    revalidateFaqRoutes();

    return NextResponse.json({ success: true, message: 'FAQ deleted.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
