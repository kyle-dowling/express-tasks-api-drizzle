import { and, asc, eq } from 'drizzle-orm';
import { db } from '../db.js';
import { tasks } from '../schema.js';
import { AppError } from '../utils/AppError.js';
import type { Task } from '../types/task.js';
import type { CreateTaskInput, UpdateTaskInput } from '../schemas/taskSchema.js';

const taskColumns = {
    id: tasks.id,
    title: tasks.title,
    completed: tasks.completed,
    user_id: tasks.userId,
};

export const getAllTasks = async ( userId: string ): Promise<Task[]> => {
    return db
        .select( taskColumns )
        .from( tasks )
        .where( eq( tasks.userId, userId ) )
        .orderBy( asc( tasks.id ) );
};

export const getTaskById = async ( id: string, userId: string ): Promise<Task> => {
    const [task] = await db
        .select( taskColumns )
        .from( tasks )
        .where( and( eq( tasks.id, Number( id ) ), eq( tasks.userId, userId ) ) );

    if ( !task ) {
        throw new AppError( `Task with ID ${id} not found`, 404 );
    }
    return task;
};

export const createTask = async ( { title, completed = false }: CreateTaskInput, userId: string ): Promise<Task> => {
    const [task] = await db
        .insert( tasks )
        .values( { title, completed, userId } )
        .returning( taskColumns );

    return task;
};

export const updateTask = async ( id: string, { title, completed }: UpdateTaskInput, userId: string ) => {
    const [task] = await db
        .update( tasks )
        .set( {
            ...( title !== undefined && { title } ),
            ...( completed !== undefined && { completed } ),
        } )
        .where( and( eq( tasks.id, Number( id ) ), eq( tasks.userId, userId ) ) )
        .returning( taskColumns );

    if ( !task ) {
        throw new AppError( `Task with ID ${id} not found`, 404 );
    }
    return task;
};

export const deleteTask = async ( id: string, userId: string ): Promise<Task> => {
    const [task] = await db
        .delete( tasks )
        .where( and( eq( tasks.id, Number( id ) ), eq( tasks.userId, userId ) ) )
        .returning( taskColumns );

    if ( !task ) {
        throw new AppError( `Task with ID ${id} not found`, 404 );
    }
    return task;
};
