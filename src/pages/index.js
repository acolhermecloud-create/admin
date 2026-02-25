import { useAuth } from "@/context/AuthContext";
import { useDash } from "@/context/DashContext";
import { formatCurrency } from "@/utils/functions";
import { Box, Card, CardContent, Typography, Grid, IconButton, Popover, TextField, Button } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { AttachMoney, CardGiftcard, People, Receipt, Store, TrendingUp, FilterList, Person, Campaign, Refresh, Sync } from "@mui/icons-material";

export default function Home() {
  const { validateToken } = useAuth();
  const isMounted = useRef(true);
  const { getViewOne } = useDash();

  const formatDate = (date) => date.toISOString().split("T")[0];

  const currentDate = new Date();
  const pastDate = new Date();
  pastDate.setDate(currentDate.getDate() - 30);

  const [startDate, setStartDate] = useState(formatDate(pastDate));
  const [endDate, setEndDate] = useState(formatDate(currentDate));
  const [anchorEl, setAnchorEl] = useState(null);

  const [dashboardData, setDashboardData] = useState({
    totalRevenue: 0,
    totalRevenueCustomers: 0,
    feeCollection: 0,
    totalDigitalStickers: 0,
    profit: 0,
    totalUsers: 0,
    totalCampaigns: 0,
    totalActiveCampaigns: 0,
    conversionRate: 0
  });

  const handleGetViewOne = async () => {
    const response = await getViewOne(startDate, endDate);
    if (response.status) {
      setDashboardData(response.data.dash);
    } else {
      toast.error("Erro ao obter dados");
    }
  };

  useEffect(() => {
    if (isMounted.current) {
      isMounted.current = false;
      validateToken();
      handleGetViewOne(); // Initial call to load data
    }

    // Update data every 10 seconds
    const intervalId = setInterval(() => {
      handleGetViewOne();
    }, 10000); // 10000ms = 10 seconds

    // Cleanup the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, [validateToken, startDate, endDate]);

  const handleOpenFilter = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseFilter = () => {
    setAnchorEl(null);
  };

  const handleFilter = () => {
    handleGetViewOne();
    handleCloseFilter();
  };

  const cardData = [
    { title: "Faturamento Total", convert: true, value: dashboardData.totalRevenue, icon: <AttachMoney fontSize="large" color="primary" /> },
    { title: "Faturamento clientes", convert: true, value: dashboardData.totalRevenueCustomers, icon: <People fontSize="large" color="primary" /> },
    { title: "Taxas Coletadas", convert: true, value: dashboardData.feeCollection, icon: <Receipt fontSize="large" color="primary" /> },
    { title: "Faturamento Campanhas", convert: true, value: dashboardData.totalDigitalStickers, icon: <CardGiftcard fontSize="large" color="primary" /> },
    { title: "Lucro", convert: true, value: dashboardData.profit, icon: <TrendingUp fontSize="large" color="success" /> },
    { title: "Taxa de Conversão", convert: false, value: `${dashboardData.conversionRate.toFixed(2)}%`, icon: <Sync fontSize="large" color="primary" /> },
    { title: "Clientes", convert: false, value: dashboardData.totalUsers, icon: <Person fontSize="large" color="primary" /> },
    { title: "Campanhas", convert: false, value: dashboardData.totalCampaigns, icon: <Campaign fontSize="large" color="primary" /> },
    { title: "Campanhas Ativas", convert: false, value: dashboardData.totalActiveCampaigns, icon: <Campaign fontSize="large" color="primary" /> },
  ];

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <IconButton onClick={handleGetViewOne}>
          <Refresh color="primary" />
        </IconButton>
        <IconButton onClick={handleOpenFilter}>
          <FilterList color="info" />
        </IconButton>
        <Popover
          open={Boolean(anchorEl)}
          anchorEl={anchorEl}
          onClose={handleCloseFilter}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Box p={2} display="flex" flexDirection="column" gap={2}>
            <TextField
              size="small"
              label="Data de Início"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              size="small"
              label="Data de Fim"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <Button sx={{ color: '#fff' }} size="small" variant="contained" color="primary" onClick={handleFilter}>
              Filtrar
            </Button>
          </Box>
        </Popover>
      </Box>
      <Grid container spacing={3}>
        {cardData.map((card, index) => (
          <Grid item xs={12} sm={12} md={6} lg={4} key={index}>
            <Card sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              p: 1,
              borderRadius: 3,
              boxShadow: 3,
              background: 'linear-gradient(to right, #ffffff, #f1f1f1)'
            }}>
              {card.icon}
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="subtitle2" fontWeight="bold">{card.title}</Typography>
                <Typography variant="h4" fontWeight="bold" color="primary">
                  {card.convert && (<>R$ {formatCurrency(`${card.value}`)}</>)}
                  {!card.convert && (<>{card.value}</>)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
