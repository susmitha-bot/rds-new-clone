import React from "react"
import { getCurrencySymbol } from "@/utils/currencyUtils"

interface TreemapContentProps {
  x?: number
  y?: number
  width?: number
  height?: number
  name?: string
  value?: number
}

const TreemapContent: React.FC<TreemapContentProps> = ({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  name = "",
  value = 0,
}) => {
  if (width < 120 || height < 50) return null

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="#6366f1"
      />
      <text
        x={x + 8}
        y={y + 22}
        fill="#ffffff"
        fontSize={12}
        fontWeight={600}
      >
        {name}
      </text>
      <text
        x={x + 8}
        y={y + 40}
        fill="#e5e7eb"
        fontSize={11}
      >
        {getCurrencySymbol('INR')}{(value / 1_00_00_000).toFixed(1)} Cr
      </text>
    </g>
  )
}

export default TreemapContent
