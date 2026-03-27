"use client"

import ProjectProgressChart from "./project-progress-chart"

interface Props {
  progress: number
}

const ProjectProgressCard = ({ progress }: Props) => {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-black">
            Project Progress
          </h3>
          <p className="text-xs text-gray-500">
            Task & claim-based progress
          </p>
        </div>

        <span className="text-3xl font-bold text-black">
          {progress}%
        </span>
      </div>

      <ProjectProgressChart progress={progress} />

      <div className="mt-3 flex gap-6 text-xs text-gray-600">
        <span>■ Progress</span>
        <span>— Claimed</span>
        <span>⋯ Pending</span>
      </div>
    </div>
  )
}

export default ProjectProgressCard
