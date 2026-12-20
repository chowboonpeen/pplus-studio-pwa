const FALLBACK_APP_URL = 'https://studio.pplus.my';

export function normalizeMalaysiaPhone(rawPhone = '') {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits || digits.length < 9) return '';
  if (digits.startsWith('60')) return digits;
  if (digits.startsWith('0')) return `6${digits}`;
  if (digits.startsWith('1') && digits.length <= 10) return `60${digits}`;
  return digits;
}

export function getStudioAppUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return FALLBACK_APP_URL;
}

export function buildLeaveWhatsAppMessage({
  eventType = 'applied',
  leave,
  applicant,
  approver,
  appUrl = getStudioAppUrl()
}) {
  const staffTag = applicant?.staffNo
    ? `[${applicant.staffNo}] ${applicant.name || 'Staff'}`
    : applicant?.name || 'Studio Staff';
  const leaveTypeLabel = leave?.typeName || leave?.type || 'Leave';
  const dateRange =
    leave?.startDate && leave?.endDate && leave.startDate !== leave.endDate
      ? `${leave.startDate} to ${leave.endDate}`
      : leave?.startDate || '-';
  const daysText = `${leave?.days ?? 1} day(s)`;

  if (eventType === 'approved') {
    return [
      '*Pplus Studio — Leave Approved ✅*',
      `• Staff: ${staffTag}`,
      `• Type: ${leaveTypeLabel}`,
      `• Dates: ${dateRange} (${daysText})`,
      `• Approved by: ${approver?.name || 'Studio Management'}`,
      '',
      `View in Studio Portal: ${appUrl}`
    ].join('\n');
  }

  if (eventType === 'rejected') {
    return [
      '*Pplus Studio — Leave Rejected ❌*',
      `• Staff: ${staffTag}`,
      `• Type: ${leaveTypeLabel}`,
      `• Dates: ${dateRange} (${daysText})`,
      `• Reviewed by: ${approver?.name || 'Studio Management'}`,
      '',
      `View in Studio Portal: ${appUrl}`
    ].join('\n');
  }

  return [
    '*Pplus Studio — New Leave Application*',
    `• Staff: ${staffTag}`,
    `• Type: ${leaveTypeLabel}`,
    `• Dates: ${dateRange} (${daysText})`,
    `• Reason: ${leave?.reason || 'Personal matter'}`,
    '• Status: Pending Approval',
    '',
    `Review & approve: ${appUrl}`
  ].join('\n');
}

export function getLeaveWhatsAppTargets({ eventType, applicant, staffList = [] }) {
  if (eventType === 'applied') {
    const managers = staffList.filter(
      (s) =>
        s.status === 'Active' &&
        s.id !== applicant?.id &&
        (s.appRole === 'director' || s.appRole === 'lead' || s.appRole === 'hr')
    );
    const phones = managers
      .map((m) => normalizeMalaysiaPhone(m.phone))
      .filter(Boolean);
    return {
      primaryPhone: phones[0] || '',
      allPhones: [...new Set(phones)],
      recipientLabel: managers[0]?.name || 'HR / Management'
    };
  }

  const applicantPhone = normalizeMalaysiaPhone(applicant?.phone);
  return {
    primaryPhone: applicantPhone,
    allPhones: applicantPhone ? [applicantPhone] : [],
    recipientLabel: applicant?.name || 'Staff'
  };
}

export function buildWhatsAppUrl(phone, message) {
  const normalized = normalizeMalaysiaPhone(phone);
  const encoded = encodeURIComponent(message || '');
  return normalized
    ? `https://wa.me/${normalized}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function openWhatsAppNotice(phone, message) {
  const url = buildWhatsAppUrl(phone, message);
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  return url;
}
