'use client'
import { usePlan } from "@/context/PlanContext";
import { useLoading } from "@/context/LoadingContext";
import { Box, Chip, Divider, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Pagination, useMediaQuery, Select, MenuItem } from "@mui/material";
import { useTheme } from '@mui/material/styles';
import { useEffect, useState } from "react";
import { formatBRL, formatCurrency, formatDecimalBRLInput, parseBRLToNumber } from "@/utils/functions";

export default function Planos() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { handleGetPlans, updatePlan } = usePlan();
  const { handleLoading, handleCloseLoading } = useLoading();

  const [plans, setPlans] = useState([]);
  const [editing, setEditing] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const listPlans = async (page, size) => {
    handleLoading();
    const response = await handleGetPlans(page, size);
    if (response.status) {
      setPlans(response.data.plans.items);
    }
    handleCloseLoading();
  };

  const handleEdit = (id, field, value) => {
    setPlans((prevPlans) =>
      prevPlans.map((plan) =>
        plan.id === id ? { ...plan, [field]: value } : plan
      )
    );
  };

  const handleBlur = async (id, updatedPlan) => {
    setEditing(null);
    await updatePlan(id, updatedPlan);
  };

  const handleAddBenefit = (id, newBenefit) => {
    setPlans((prevPlans) => {
      const updatedPlans = prevPlans.map((plan) =>
        plan.id === id ? { ...plan, benefits: [...plan.benefits, newBenefit] } : plan
      );
      const updatedPlan = updatedPlans.find((plan) => plan.id === id);
      handleBlur(id, updatedPlan);
      return updatedPlans;
    });
  };

  const handleRemoveBenefit = (id, benefitToRemove) => {
    setPlans((prevPlans) => {
      const updatedPlans = prevPlans.map((plan) =>
        plan.id === id ? { ...plan, benefits: plan.benefits.filter(b => b !== benefitToRemove) } : plan
      );
      const updatedPlan = updatedPlans.find((plan) => plan.id === id);
      handleBlur(id, updatedPlan);
      return updatedPlans;
    });
  };

  useEffect(() => {
    listPlans(1, pageSize);
  }, []);

  return (
    <>
      <Typography variant="h5" fontWeight={600}>Planos</Typography>
      <Divider />
      <Typography sx={{ py: 2 }} variant="body2">Planos disponíveis para clientes</Typography>
      <Stack direction={isMobile ? 'column' : 'row'} sx={{ mt: 2, flexGrow: 1 }}>
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <TableContainer sx={{ maxHeight: 800 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Título</TableCell>
                  <TableCell>Descrição</TableCell>
                  <TableCell>%</TableCell>
                  <TableCell>Taxa Fixa</TableCell>
                  <TableCell>Benefícios</TableCell>
                  <TableCell>Precisa de aprovação?</TableCell>
                  <TableCell>Padrão?</TableCell>
                  <TableCell>Ativo?</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {plans.map((plan) => (
                  <TableRow key={plan.id}>
                    {['title', 'description', 'percentToBeCharged'].map((field) => (
                      <TableCell key={field} onDoubleClick={() => setEditing({ id: plan.id, field })}>
                        {editing?.id === plan.id && editing.field === field ? (
                          <TextField
                            fullWidth
                            size="small"
                            defaultValue={plan[field]}
                            onBlur={() => handleBlur(plan.id, plan)}
                            onChange={(e) => handleEdit(plan.id, field, e.target.value)}
                            autoFocus
                          />
                        ) : (
                          <Typography variant="body2" color="initial">
                            {plan[field]}
                          </Typography>
                        )}
                      </TableCell>
                    ))}

                    {/* Taxa Fixa formatada em BRL */}
                    <TableCell onDoubleClick={() => setEditing({ id: plan.id, field: 'fixedRate' })}>
                    {editing?.id === plan.id && editing.field === 'fixedRate' ? (
                        <TextField
                          fullWidth
                          size="small"
                          defaultValue={formatDecimalBRLInput(plan.fixedRate)}
                          onBlur={(e) => {
                            const parsed = parseBRLToNumber(e.target.value);
                            handleEdit(plan.id, 'fixedRate', parsed);
                            handleBlur(plan.id, { ...plan, fixedRate: parsed });
                          }}
                          onChange={(e) => {
                            const parsed = parseBRLToNumber(e.target.value);
                            handleEdit(plan.id, 'fixedRate', parsed);
                          }}
                          autoFocus
                        />
                      ) : (
                        formatBRL(`${plan.fixedRate}`)
                      )}
                    </TableCell>
                    <TableCell>
                      {plan.benefits.map((benefit, index) => (
                        <Chip
                          key={index}
                          size="small"
                          sx={{ m: 0.5 }}
                          label={benefit}
                          onDelete={() => handleRemoveBenefit(plan.id, benefit)}
                        />
                      ))}
                      <TextField
                        size="small"
                        placeholder="Novo benefício"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.target.value) {
                            handleAddBenefit(plan.id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                      />
                    </TableCell>

                    {/* Editando "Precisa de aprovação?" com Select */}
                    <TableCell onDoubleClick={() => setEditing({ id: plan.id, field: 'needApproval' })}>
                      {editing?.id === plan.id && editing.field === 'needApproval' ? (
                        <Select
                          fullWidth
                          size="small"
                          value={plan.needApproval ? 'Sim' : 'Não'}
                          onChange={(e) => handleEdit(plan.id, 'needApproval', e.target.value === 'Sim')}
                          onBlur={() => handleBlur(plan.id, plan)}
                        >
                          <MenuItem value="Sim">Sim</MenuItem>
                          <MenuItem value="Não">Não</MenuItem>
                        </Select>
                      ) : (
                        plan.needApproval ? 'Sim' : 'Não'
                      )}
                    </TableCell>

                    {/* Editando "Padrão?" com Select */}
                    <TableCell onDoubleClick={() => setEditing({ id: plan.id, field: 'default' })}>
                      {editing?.id === plan.id && editing.field === 'default' ? (
                        <Select
                          fullWidth
                          size="small"
                          value={plan.default ? 'Sim' : 'Não'}
                          onChange={(e) => handleEdit(plan.id, 'default', e.target.value === 'Sim')}
                          onBlur={() => handleBlur(plan.id, plan)}
                        >
                          <MenuItem value="Sim">Sim</MenuItem>
                          <MenuItem value="Não">Não</MenuItem>
                        </Select>
                      ) : (
                        plan.default ? 'Sim' : 'Não'
                      )}
                    </TableCell>

                    {/* Editando "Status" com Select */}
                    <TableCell onDoubleClick={() => setEditing({ id: plan.id, field: 'active' })}>
                      {editing?.id === plan.id && editing.field === 'active' ? (
                        <Select
                          fullWidth
                          size="small"
                          value={plan.active ? 'Sim' : 'Não'}
                          onChange={(e) => handleEdit(plan.id, 'active', e.target.value === 'Sim')}
                          onBlur={() => handleBlur(plan.id, plan)}
                        >
                          <MenuItem value="Sim">Sim</MenuItem>
                          <MenuItem value="Não">Não</MenuItem>
                        </Select>
                      ) : (
                        plan.active ? 'Sim' : 'Não'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>



            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, mb: 3 }}>
            <Pagination
              count={Math.ceil(plans.length / pageSize)}
              page={currentPage}
              onChange={(_, value) => setCurrentPage(value)}
              color="primary"
              shape="rounded"
              size={!isMobile ? 'large' : 'medium'}
              showFirstButton
              showLastButton
            />
          </Box>
        </Paper>
      </Stack>
    </>
  );
}
