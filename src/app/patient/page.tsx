"use client";

import { Suspense } from "react";
import { PatientPortal } from "@/components/workspace/patient-portal";
import { AccessGate } from "@/components/workspace/shell";

export default function PatientPage() { return <Suspense fallback={<div className="m-2.5 rounded-[20px] bg-white p-10">Opening your care profile…</div>}><AccessGate patient><PatientPortal/></AccessGate></Suspense>; }
