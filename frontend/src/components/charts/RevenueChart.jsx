import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

// REVENUE CHART COMPONENT

function RevenueChart({ data = [] }) {

  // FORMAT API DATA

  const formattedData = data.map(
    (item) => {

      const date = new Date(
        item.month
      );


      return {

        month: date.toLocaleDateString(
          "en-IN",
          {
            month: "short",
            year: "2-digit",
          }
        ),

        revenue: Number(
          item.total_revenue || 0
        ),

      };
    }
  );

  // FORMAT Y AXIS

  const formatYAxis = (value) => {

    const number = Number(value);


    if (number >= 10000000) {

      return `₹${(
        number / 10000000
      ).toFixed(1)}Cr`;

    }


    if (number >= 100000) {

      return `₹${(
        number / 100000
      ).toFixed(1)}L`;

    }


    if (number >= 1000) {

      return `₹${(
        number / 1000
      ).toFixed(1)}K`;

    }


    return `₹${number}`;
  };

  // FORMAT TOOLTIP VALUE

  const formatTooltip = (value) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(
      Number(value)
    );
  };


  // EMPTY DATA STATE

  if (formattedData.length === 0) {

    return (

      <div
        style={{
          width: "100%",
          height: 320,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >

        No revenue data available.

      </div>
    );
  }


  // CHART

  return (

    <div
      style={{
        width: "100%",
        height: 320,
      }}
    >

      <ResponsiveContainer
        width="100%"
        height="100%"
      >

        <LineChart
          data={formattedData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 20,
          }}
        >


          {/* GRID */}


          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#334155"
            opacity={0.35}
          />


          {/* X AXIS */}


          <XAxis
            dataKey="month"
            tick={{
              fontSize: 12,
              fill: "#94a3b8",
            }}
            axisLine={{
              stroke: "#475569",
            }}
            tickLine={false}
          />


          {/* Y AXIS */}


          <YAxis
            tickFormatter={
              formatYAxis
            }
            tick={{
              fontSize: 12,
              fill: "#94a3b8",
            }}
            axisLine={{
              stroke: "#475569",
            }}
            tickLine={false}
            width={85}
          />


          {/* TOOLTIP */}


          <Tooltip
            formatter={(value) => [
              formatTooltip(value),
              "Revenue",
            ]}
            labelStyle={{
              color: "#111827",
            }}
            contentStyle={{
              backgroundColor: "#ffffff",
              borderRadius: "8px",
              border: "1px solid #e5e7eb",
            }}
          />


          {/* REVENUE LINE */}


          <Line
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#4f8cff"
            strokeWidth={3}
            dot={{
              r: 4,
              fill: "#4f8cff",
              strokeWidth: 0,
            }}
            activeDot={{
              r: 7,
            }}
          />

        </LineChart>

      </ResponsiveContainer>

    </div>
  );
}


export default RevenueChart;