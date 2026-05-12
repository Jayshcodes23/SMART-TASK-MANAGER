import pandas as pd
import numpy as np

def calculate_task_analytics(tasks_data):
    """
    Calculate summary statistics from a list of tasks using Pandas.
    tasks_data should be a list of dictionaries.
    """
    if not tasks_data:
        return {
            'total_tasks': 0,
            'completed_tasks': 0,
            'pending_tasks': 0,
            'completion_percentage': 0.0
        }
        
    df = pd.DataFrame(tasks_data)
    
    total_tasks = len(df)
    
    if 'status' in df.columns:
        completed_tasks = int((df['status'] == 'Completed').sum())
        pending_tasks = int((df['status'] == 'Pending').sum())
    else:
        completed_tasks = 0
        pending_tasks = total_tasks
        
    completion_percentage = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0.0
    
    return {
        'total_tasks': total_tasks,
        'completed_tasks': completed_tasks,
        'pending_tasks': pending_tasks,
        'completion_percentage': round(completion_percentage, 1)
    }
