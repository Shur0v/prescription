"use client";

import { useParams, useSearchParams } from "next/navigation";
import { BloodNetPreview } from "@/components/workspace/bloodnet-preview";
import { Suspense } from "react";
import { AccessGate, DashboardShell } from "@/components/workspace/shell";
import { Overview, Analytics } from "@/components/workspace/overview";
import { PrescriptionList } from "@/components/workspace/prescription-list";
import { PrescriptionEditor } from "@/components/workspace/prescription-editor";
import { TemplateEditor } from "@/components/workspace/template-editor";
import { Patients } from "@/components/workspace/patients";
import { Settings } from "@/components/workspace/settings";
import { Empty, card } from "@/components/workspace/primitives";
import { PracticeModule } from "@/components/workspace/practice-module";
import { PatientChart } from "@/components/workspace/patient-chart";
import { DataTools, ActivityHistory } from "@/components/workspace/data-tools";
import { moduleSpecs, type ModuleKey } from "@/lib/practice";

function DashboardContent() {
  const { section = [] } = useParams<{ section?: string[] }>();
  const searchParams = useSearchParams();
  let content;
  if (!section.length) content = <Overview/>;
  else if (section[0] === "bloodnet") content = <BloodNetPreview/>;
  else if (section[0] === "prescriptions" && section[1]) content = <PrescriptionEditor key={`${section[1]}:${searchParams.toString()}`} id={section[1] === "new" ? undefined : section[1]}/>;
  else if (section[0] === "prescriptions") content = <PrescriptionList/>;
  else if (section[0] === "templates") content = <TemplateEditor/>;
  else if (section[0] === "patients" && section[1]) content = <PatientChart key={section[1]} id={section[1]}/>;
  else if (section[0] === "patients") content = <Patients/>;
  else if (section[0] === "analytics") content = <Analytics/>;
  else if (section[0] === "settings") content = <Settings/>;
  else if (section[0] === "activity") content = <ActivityHistory/>;
  else if (section[0] === "tools") content = <DataTools/>;
  else if (section[0] in moduleSpecs) content = <PracticeModule key={`${section[0]}:${searchParams.toString()}`} module={section[0] as ModuleKey}/>;
  else content = <div className={card}><Empty title="This page isn’t here" description="Use the navigation to return to your practice."/></div>;
  return <AccessGate><DashboardShell>{content}</DashboardShell></AccessGate>;
}
export default function DashboardPage() { return <Suspense fallback={<div className="m-2.5 rounded-[20px] bg-white p-8">Opening your practice…</div>}><DashboardContent/></Suspense>; }
