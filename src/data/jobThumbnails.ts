import jobClinical from '@/assets/jobs/job-clinical.png';
import jobManagement from '@/assets/jobs/job-management.png';
import jobAcademic from '@/assets/jobs/job-academic.png';
import jobIndustry from '@/assets/jobs/job-industry.png';
import jobEquipment from '@/assets/jobs/job-equipment.png';
import jobOther from '@/assets/jobs/job-other.png';
import { JobCategory } from '@/data/jobs';

export const JOB_CATEGORY_THUMBNAILS: Record<JobCategory, string> = {
  clinical: jobClinical,
  management: jobManagement,
  academic: jobAcademic,
  industry: jobIndustry,
  equipment: jobEquipment,
  other: jobOther,
};
