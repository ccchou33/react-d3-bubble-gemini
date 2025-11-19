import React, { useRef, useEffect, useState } from "react";
import * as d3 from "d3";

// --- 1. BubbleChart 元件 ---
const BubbleChart = ({ data, width = 600, height = 400 }) => {
  const svgRef = useRef(null);

  // Tooltip 狀態
  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    content: null,
  });

  useEffect(() => {
    if (!data || data.length === 0) return;

    // 設定邊距與繪圖範圍
    const margin = { top: 40, right: 40, bottom: 40, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // 清除舊畫面

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // 定義比例尺
    const xMax = d3.max(data, (d) => d.x) || 100;
    const yMax = d3.max(data, (d) => d.y) || 100;

    const xScale = d3
      .scaleLinear()
      .domain([0, xMax * 1.1])
      .range([0, innerWidth]);
    const yScale = d3
      .scaleLinear()
      .domain([0, yMax * 1.1])
      .range([innerHeight, 0]);

    // 繪製座標軸
    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale));

    g.append("g").call(d3.axisLeft(yScale));

    // 繪製氣泡
    g.selectAll("circle")
      .data(data)
      .join("circle")
      .attr("cx", (d) => xScale(d.x))
      .attr("cy", (d) => yScale(d.y))
      .attr("r", (d) => xScale(d.size) - xScale(0)) // 轉換半徑
      .attr("fill", "rgba(65, 105, 225, 0.6)")
      .attr("stroke", "#333")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")
      // 互動事件
      .on("mousemove", (event, d) => {
        setTooltip({
          visible: true,
          x: event.pageX,
          y: event.pageY,
          content: d,
        });
        d3.select(event.currentTarget)
          .attr("stroke-width", 3)
          .attr("fill", "rgba(65, 105, 225, 0.9)");
      })
      .on("mouseleave", (event) => {
        setTooltip((prev) => ({ ...prev, visible: false }));
        d3.select(event.currentTarget)
          .attr("stroke-width", 1)
          .attr("fill", "rgba(65, 105, 225, 0.6)");
      });
  }, [data, width, height]);

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        style={{
          border: "1px solid #ccc",
          background: "#fafafa",
          borderRadius: "8px",
        }}
      />
      {tooltip.visible && (
        <div
          style={{
            position: "fixed",
            top: tooltip.y - 15,
            left: tooltip.x + 15,
            transform: "translateY(-100%)",
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            color: "#fff",
            padding: "8px 12px",
            borderRadius: "4px",
            pointerEvents: "none",
            fontSize: "12px",
            zIndex: 9999,
            whiteSpace: "nowrap",
            boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
          }}
        >
          <strong>Bubble Data</strong>
          <div style={{ marginTop: "4px" }}>
            X: {tooltip.content.x.toFixed(1)}
          </div>
          <div>Y: {tooltip.content.y.toFixed(1)}</div>
          <div>Radius: {tooltip.content.size}</div>
        </div>
      )}
    </div>
  );
};

// --- 2. App 主程式 ---
export default function App() {
  const [chartData, setChartData] = useState([]);

  // 產生隨機資料
  const generateData = () => {
    const newData = Array.from({ length: 15 }, () => ({
      id: Math.random().toString(36).substr(2, 5),
      x: Math.floor(Math.random() * 100),
      y: Math.floor(Math.random() * 100),
      size: Math.floor(Math.random() * 6) + 2, // 半徑 2-8
    }));
    setChartData(newData);
  };

  useEffect(() => {
    generateData();
  }, []);

  return (
    <div className="App" style={{ fontFamily: "sans-serif", padding: "20px" }}>
      <h1>React + D3 Bubble Chart</h1>
      <p>Move mouse over bubbles to see tooltip.</p>

      <button
        onClick={generateData}
        style={{
          marginBottom: "20px",
          padding: "8px 16px",
          cursor: "pointer",
          fontSize: "14px",
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
        }}
      >
        Randomize Data
      </button>

      <div>
        <BubbleChart data={chartData} width={600} height={400} />
      </div>
    </div>
  );
}
