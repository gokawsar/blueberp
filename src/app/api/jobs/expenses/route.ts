import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserIdFromRequest } from '@/lib/auth';

// GET - Fetch expenses for a job
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json(
        { success: false, error: 'Job ID required' },
        { status: 400 }
      );
    }

    const expenses = await prisma.jobExpense.findMany({
      where: { 
        jobId: parseInt(jobId),
        isActive: true 
      },
      orderBy: { createdAt: 'asc' }
    });

    // Calculate total expenses
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    return NextResponse.json({
      success: true,
      data: expenses,
      totalExpenses
    });

  } catch (error) {
    console.error('Get expenses error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}


// Single expense: { jobId, description, category, amount, date, notes }
// Batch: { jobId, expenses: [{ id?, description, category, amount }] }
export async function POST(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { jobId, description, category, amount, date, notes, expenses } = body;

    // Check if this is a batch request
    if (Array.isArray(expenses)) {
      // Batch save - require jobId and array of expenses
      if (!jobId || expenses.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Job ID and expenses array are required' },
          { status: 400 }
        );
      }

      // Verify job belongs to user
      const job = await prisma.job.findFirst({
        where: { id: parseInt(jobId), userId }
      });

      if (!job) {
        return NextResponse.json(
          { success: false, error: 'Job not found or unauthorized' },
          { status: 404 }
        );
      }

      // Process all expenses in a transaction
      const result = await prisma.$transaction(async (tx) => {
        const results = [];
        
        for (const exp of expenses) {
          if (exp.id && exp.id > 0) {
            // Update existing expense
            const updated = await tx.jobExpense.update({
              where: { id: exp.id },
              data: {
                description: exp.description,
                category: exp.category,
                amount: parseFloat(exp.amount) || 0,
              }
            });
            results.push({ ...updated, action: 'updated' });
          } else if (exp.description && exp.amount > 0) {
            // Create new expense (only if has valid data)
            const created = await tx.jobExpense.create({
              data: {
                jobId: parseInt(jobId),
                description: exp.description,
                category: exp.category || 'Other',
                amount: parseFloat(exp.amount) || 0,
              }
            });
            results.push({ ...created, action: 'created' });
          }
        }

        // Recalculate job totals in same transaction
        const allExpenses = await tx.jobExpense.findMany({
          where: { jobId: parseInt(jobId), isActive: true }
        });
        const totalExpenses = allExpenses.reduce((sum, e) => sum + e.amount, 0);

        // Get job with items to calculate proper total
        const updatedJob = await tx.job.findUnique({
          where: { id: parseInt(jobId) },
          include: { items: true }
        });

        // Calculate total from items
        let calculatedTotalAmount = 0;
        if (updatedJob && updatedJob.items && updatedJob.items.length > 0) {
          calculatedTotalAmount = updatedJob.items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
        }
        
        const finalTotalAmount = calculatedTotalAmount > 0 ? calculatedTotalAmount : (updatedJob?.totalAmount || 0);
        const expectedProfit = finalTotalAmount - totalExpenses;

        await tx.job.update({
          where: { id: parseInt(jobId) },
          data: {
            totalExpenses,
            expectedProfit,
            totalAmount: finalTotalAmount,
          }
        });

        return { expenses: results, totalExpenses };
      });

      return NextResponse.json({
        success: true,
        data: result.expenses,
        totalExpenses: result.totalExpenses,
        message: `${result.expenses.length} expense(s) saved successfully`
      });
    }

    // Single expense create (original logic)
    if (!jobId || !description || !category || !amount) {
      return NextResponse.json(
        { success: false, error: 'Job ID, description, category and amount are required' },
        { status: 400 }
      );
    }

    // Verify job belongs to user
    const job = await prisma.job.findFirst({
      where: { id: parseInt(jobId), userId }
    });

    if (!job) {
      return NextResponse.json(
        { success: false, error: 'Job not found or unauthorized' },
        { status: 404 }
      );
    }

    // Create expense with transaction
    const expense = await prisma.$transaction(async (tx) => {
      const newExpense = await tx.jobExpense.create({
        data: {
          jobId: parseInt(jobId),
          description,
          category,
          amount: parseFloat(amount),
          date: date ? new Date(date) : null,
          notes
        }
      });

      // Get all active expenses
      const allExpenses = await tx.jobExpense.findMany({
        where: { jobId: parseInt(jobId), isActive: true }
      });
      const totalExpenses = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);

      // Calculate total from items
      const updatedJob = await tx.job.findUnique({
        where: { id: parseInt(jobId) },
        include: { items: true }
      });

      let calculatedTotalAmount = 0;
      if (updatedJob && updatedJob.items && updatedJob.items.length > 0) {
        calculatedTotalAmount = updatedJob.items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
      }

      const finalTotalAmount = calculatedTotalAmount > 0 ? calculatedTotalAmount : (updatedJob?.totalAmount || 0);
      const expectedProfit = finalTotalAmount - totalExpenses;

      await tx.job.update({
        where: { id: parseInt(jobId) },
        data: {
          totalExpenses,
          expectedProfit,
          totalAmount: finalTotalAmount,
        }
      });

      return newExpense;
    });

    return NextResponse.json({
      success: true,
      data: expense,
      message: 'Expense added successfully'
    });

  } catch (error) {
    console.error('Create expense error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create expense' },
      { status: 500 }
    );
  }
}

// PUT - Update an expense
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, description, category, amount, date, notes, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Expense ID required' },
        { status: 400 }
      );
    }

    const expense = await prisma.jobExpense.update({
      where: { id },
      data: {
        description,
        category,
        amount: amount ? parseFloat(amount) : undefined,
        date: date ? new Date(date) : undefined,
        notes,
        isActive
      }
    });

    // Update job's totals
    const jobId = expense.jobId;
    const job = await prisma.job.findUnique({
      where: { id: jobId }
    });

    if (job) {
      const allExpenses = await prisma.jobExpense.findMany({
        where: { jobId, isActive: true }
      });
      const totalExpenses = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const expectedProfit = job.totalAmount - totalExpenses;

      await prisma.job.update({
        where: { id: jobId },
        data: {
          totalExpenses,
          expectedProfit
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: expense,
      message: 'Expense updated successfully'
    });

  } catch (error) {
    console.error('Update expense error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete an expense (soft delete)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Expense ID required' },
        { status: 400 }
      );
    }

    // Soft delete
    const expense = await prisma.jobExpense.update({
      where: { id: parseInt(id) },
      data: { isActive: false }
    });

    // Update job's totals
    const jobId = expense.jobId;
    const job = await prisma.job.findUnique({
      where: { id: jobId }
    });

    if (job) {
      const allExpenses = await prisma.jobExpense.findMany({
        where: { jobId, isActive: true }
      });
      const totalExpenses = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const expectedProfit = job.totalAmount - totalExpenses;

      await prisma.job.update({
        where: { id: jobId },
        data: {
          totalExpenses,
          expectedProfit
        }
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Expense deleted successfully'
    });

  } catch (error) {
    console.error('Delete expense error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
