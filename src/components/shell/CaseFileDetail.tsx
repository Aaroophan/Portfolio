"use client";
import type { CaseFileDetail as Detail } from "./CaseFileHost";
import { ExperienceCaseFile, EducationCaseFile } from "../sections/ProfessionalDetails";
import { ProjectCaseFile } from "../sections/discovery/ProjectCaseFile";
export default function CaseFileDetail({detail}: {detail:Detail}) {
  switch(detail.kind) {
    case "experience": return <ExperienceCaseFile record={detail.record}/>;
    case "education": return <EducationCaseFile record={detail.record}/>;
    case "project": return <ProjectCaseFile project={detail.record} index={detail.index} total={detail.total}/>;
  }
}
