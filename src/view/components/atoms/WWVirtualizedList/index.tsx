import { FlatList } from 'react-native'
import React, { ReactNode } from 'react';

interface WWVirtualizedListProps {
    children: ReactNode;
}

const WWVirtualizedList: React.FC<WWVirtualizedListProps> = (props) => {
    return (
        <FlatList
            data={[]}
            ListEmptyComponent={null}
            keyExtractor={() => "dummy"}
            renderItem={null}
            ListHeaderComponent={() => (
                <React.Fragment>{props.children}</React.Fragment>
            )}
        />
    );
};


export default WWVirtualizedList;