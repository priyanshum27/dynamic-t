'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  TextField,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from '@mui/material';
import { DragHandle } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  updateColumnVisibility,
  addColumn,
  updateColumnOrder,
} from '@/store/slices/tableSlice';
import { Column } from '@/types';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

interface ManageColumnsModalProps {
  open: boolean;
  onClose: () => void;
}

interface NewColumnForm {
  field: string;
  headerName: string;
  width: number;
  type: 'string' | 'number' | 'date';
}

export default function ManageColumnsModal({
  open,
  onClose,
}: ManageColumnsModalProps) {
  const dispatch = useAppDispatch();
  const columns = useAppSelector((state) => state.table.columns);
  const [showAddColumn, setShowAddColumn] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewColumnForm>({
    defaultValues: {
      field: '',
      headerName: '',
      width: 150,
      type: 'string',
    },
  });

  const handleVisibilityChange = (field: string, checked: boolean) => {
    dispatch(updateColumnVisibility({ field, visible: checked }));
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(columns);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order property for each column
    const updatedColumns = items.map((col, index) => ({
      ...col,
      order: index,
    }));

    dispatch(updateColumnOrder(updatedColumns));
  };

  const onSubmit = (data: NewColumnForm) => {
    const newColumn: Column = {
      ...data,
      visible: true,
      order: columns.length,
      editable: true,
    };
    dispatch(addColumn(newColumn));
    setShowAddColumn(false);
    reset();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="columns">
            {(provided) => (
              <List {...provided.droppableProps} ref={provided.innerRef}>
                {[...columns]
                  .sort((a, b) => a.order - b.order)
                  .map((column, index) => (
                    <Draggable
                      key={column.field}
                      draggableId={column.field}
                      index={index}
                    >
                      {(provided) => (
                        <ListItem
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          secondaryAction={
                            <Checkbox
                              edge="end"
                              checked={column.visible}
                              onChange={(e) =>
                                handleVisibilityChange(
                                  column.field,
                                  e.target.checked
                                )
                              }
                            />
                          }
                        >
                          <div {...provided.dragHandleProps}>
                            <DragHandle />
                          </div>
                          <ListItemText
                            primary={column.headerName}
                            secondary={"Field: " + column.field}
                            sx={{ ml: 2 }}
                          />
                        </ListItem>
                      )}
                    </Draggable>
                  ))}
                {provided.placeholder}
              </List>
            )}
          </Droppable>
        </DragDropContext>

        {showAddColumn && (
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <Controller
              name="field"
              control={control}
              rules={{ required: 'Field is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Field Name"
                  error={!!errors.field}
                  helperText={errors.field?.message}
                  fullWidth
                />
              )}
            />

            <Controller
              name="headerName"
              control={control}
              rules={{ required: 'Header Name is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Header Name"
                  error={!!errors.headerName}
                  helperText={errors.headerName?.message}
                  fullWidth
                />
              )}
            />

            <Controller
              name="width"
              control={control}
              rules={{
                required: 'Width is required',
                min: { value: 50, message: 'Min width is 50' },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Width"
                  type="number"
                  error={!!errors.width}
                  helperText={errors.width?.message}
                  fullWidth
                />
              )}
            />

            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Type</InputLabel>
                  <Select {...field} label="Type">
                    <MenuItem value="string">Text</MenuItem>
                    <MenuItem value="number">Number</MenuItem>
                    <MenuItem value="date">Date</MenuItem>
                  </Select>
                  <FormHelperText>Select the data type for this column</FormHelperText>
                </FormControl>
              )}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        {!showAddColumn && (
          <Button onClick={() => setShowAddColumn(true)} color="primary">
            Add Column
          </Button>
        )}
        {showAddColumn && (
          <>
            <Button onClick={() => setShowAddColumn(false)}>Cancel</Button>
            <Button onClick={handleSubmit(onSubmit)} variant="contained">
              Save Column
            </Button>
          </>
        )}
        <Button onClick={onClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}