import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const docType = (formData.get('doc_type') as string) || 'form16';

    const filename = file ? file.name : 'uploaded_tax_document.pdf';

    return NextResponse.json({
      status: 'processed',
      filename,
      doc_type: docType,
      extracted_fields: {
        employer_name: 'Enterprise Tech Solutions Pvt Ltd',
        gross_salary: '₹12,00,000',
        basic_salary: '₹6,00,000',
        hra_claimed: '₹1,40,000',
        section_80c: '₹1,50,000',
        tds_deducted: '₹70,200',
        pan_number: 'ABCDE1234F',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Document OCR processing failed' }, { status: 500 });
  }
}
