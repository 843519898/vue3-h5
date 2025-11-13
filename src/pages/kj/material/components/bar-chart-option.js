export default function echartOption(
  data = [],
  key = 'order_num',
  xKey = 'rate',
  typeName = '商品总订单量',
  isShowXAllTitle = false,
) {
  const xAxis = []
  const count1 = []
  data.forEach((item) => {
    xAxis.push(item[xKey])
    count1.push(item[key])
  })
  return {
    option: {
      grid: {
        left: '2%',
        right: '6%',
        top: '10%',
        bottom: '5%',
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        formatter(params) {
          let res = ''
          res += `${params[0].marker + params[0].seriesName}: ${params[0].data}`
          return res
        },
        axisPointer: {
          type: 'shadow',
        },
      },
      axisPointer: {
        lineStyle: {
          color: '#FFE5DF',
        },
      },
      color: ['#CC97FF', '#88DB36', '#60BFFF', '#FF7C89'],
      xAxis: {
        type: 'category',
        data: xAxis,
        axisTick: {
          show: false,
        },
        axisLabel: {
          interval: isShowXAllTitle ? 0 : 'auto',
          color: '#999',
          fontSize: 12,
        },
        axisLine: {
          lineStyle: {
            color: '#E8EBF1',
          },
        },
      },
      yAxis: [
        {
          type: 'value',
          axisLine: {
            show: false,
          },
          axisLabel: {
            formatter: '{value}%',
            color: '#999',
            fontSize: 12,
          },
          axisTick: {
            show: false,
          },
        },
      ],
      series: [
        {
          name: typeName,
          itemStyle: {
            color: '#FF5628',
            // opacity: 0.5
          },
          data: count1,
          barWidth: '40%',
          type: 'bar',
          smooth: false,
        },
      ],
    },
  }
}
