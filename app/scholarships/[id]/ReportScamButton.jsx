'use client';

import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import ReportScamModal from '../../../components/common/ReportScamModal';

export default function ReportScamButton({ scholarship }) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-semibold text-xs flex items-center gap-1.5 transition ml-auto"
      >
        <ShieldAlert className="w-3.5 h-3.5" />
        <span>Report Suspicious</span>
      </button>

      <ReportScamModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={{
          scholarshipId: scholarship.id,
          scholarshipName: scholarship.title,
          websiteUrl: scholarship.applicationUrl || scholarship.officialWebsiteUrl || '',
          organizationName: scholarship.organizationName,
        }}
      />
    </>
  );
}
